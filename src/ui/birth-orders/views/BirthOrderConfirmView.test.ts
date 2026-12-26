/* Characterization of "Confirmar orden de parición": what each button sends, says and opens. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	put: vi.fn(),
	success: vi.fn(),
	error: vi.fn(),
	navigate: vi.fn(),
	invalidate: vi.fn(),
	state: null as unknown,
	search: '',
	draft: undefined as unknown
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate));
vi.mock('react-router', () => ({
	useNavigate: () => h.navigate,
	useLocation: () => ({ state: h.state }),
	useSearchParams: () => [new URLSearchParams(h.search)]
}));
vi.mock('sonner', () => ({ toast: { success: h.success, error: h.error, warning: vi.fn() } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post, put: h.put } }));
vi.mock('@mui/material', () => ({
	Box: 'Box',
	Button: 'Button',
	CircularProgress: 'CircularProgress',
	Stack: 'Stack'
}));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/components/ViewLayout', () => ({ default: 'Layout' }));
vi.mock('../components/confirm/BirthOrderSummaryCard', () => ({ default: 'Summary' }));
vi.mock('../components/confirm/BirthOrderFemalesList', () => ({ default: 'Females' }));
vi.mock('@/features/birth-orders/hooks/useBirthOrder', () => ({ useBirthOrder: () => ({ data: h.draft }) }));
vi.mock('@/features/caravans/hooks/useCaravans', () => ({
	useCaravans: () => ({
		data: [
			{
				id: 1,
				identification: 'V-1',
				category: 'Vaca',
				batch_name: 'Cría 1',
				active_gestation: {
					estimated_due_date: '2027-01-10',
					gestation_stage: 'head',
					sires: [],
					calving_overdue_reported_at: null
				}
			}
		],
		isLoading: false
	})
}));

import { nodesOf, render, settle, unmount } from '@/utils/testing/hookHarness';
import BirthOrderConfirmView from './BirthOrderConfirmView';

const header = {
	periodStart: '2027-01-01',
	periodEnd: '',
	employeeId: null,
	responsable: ' Juan ',
	observations: '  '
};
const payload = {
	period_start: '2027-01-01',
	period_end: null,
	employee_id: null,
	responsable: 'Juan',
	observations: null,
	animals: [{ caravan_id: 1 }]
};
const draw = () => {
	render(() => (BirthOrderConfirmView as (props: object) => unknown)({}));

	return nodesOf(render(() => (BirthOrderConfirmView as (props: object) => unknown)({})));
};
const press = async (label: string) => {
	const button = draw().find((n) => n.type === 'Button' && n.props.children === label);
	(button?.props.onClick as () => void)();
	await settle();
};
const refusal = (data: object) => ({ response: { status: 422, data } });

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	h.state = { orderId: null, orderCode: null, motherIds: [1], header };
	h.search = '';
	h.draft = undefined;
});

it('saves a new order as a draft', async () => {
	h.post.mockResolvedValueOnce({ data: { id: 5, code: 'PA-5', status: 'DRAFT' } });

	await press('Guardar borrador');

	expect(h.post.mock.calls).toEqual([['/birth-orders', { ...payload, issue: false }]]);
	expect(h.success.mock.calls).toEqual([['Borrador PA-5 guardado']]);
	expect(h.invalidate.mock.calls).toEqual([[{ queryKey: ['birth-orders'] }]]);
	expect(h.navigate.mock.calls).toEqual([['/birth-orders?orderId=5']]);
});

it('creates a new order already issued, in one request', async () => {
	h.post.mockResolvedValueOnce({ data: { id: 5, code: 'PA-5', status: 'ISSUED' } });

	await press('Crear y emitir orden');

	expect(h.post.mock.calls).toEqual([['/birth-orders', { ...payload, issue: true }]]);
	expect(h.success.mock.calls).toEqual([['Orden PA-5 emitida']]);
	expect(h.navigate.mock.calls).toEqual([['/birth-orders?orderId=5']]);
});

it('stays on the screen with the reason when creating is refused', async () => {
	h.post.mockRejectedValueOnce(refusal({ message: 'x', errors: { animals: ['La V-1 ya está en otra orden.'] } }));

	await press('Guardar borrador');

	expect(h.error.mock.calls).toEqual([['La V-1 ya está en otra orden.']]);
	expect(h.navigate).not.toHaveBeenCalled();
	expect(h.invalidate).not.toHaveBeenCalled();
});

it('says something when the server does not answer', async () => {
	h.post.mockRejectedValueOnce(new Error('Network Error'));

	await press('Guardar borrador');

	expect(h.error.mock.calls).toEqual([['No se pudo crear la orden de parición']]);
});

it('saves the changes of a draft', async () => {
	h.search = 'orderId=9';
	h.put.mockResolvedValueOnce({ data: { id: 9, code: 'PA-9' } });

	await press('Guardar cambios');

	expect(h.put.mock.calls).toEqual([['/birth-orders/9', { ...payload, issue: false }]]);
	expect(h.post).not.toHaveBeenCalled();
	expect(h.success.mock.calls).toEqual([['Borrador PA-9 actualizado']]);
	expect(h.navigate.mock.calls).toEqual([['/birth-orders?orderId=9']]);
});

it('saves a draft and then issues it', async () => {
	h.search = 'orderId=9';
	h.put.mockResolvedValueOnce({ data: { id: 9, code: 'PA-9' } });
	h.post.mockResolvedValueOnce({ data: { id: 9, code: 'PA-9' } });

	await press('Guardar y emitir');

	expect(h.post.mock.calls.map(([url]) => url)).toEqual(['/birth-orders/9/issue']);
	expect(h.success.mock.calls).toEqual([['Borrador PA-9 actualizado'], ['Orden PA-9 emitida']]);
	expect(h.invalidate).toHaveBeenCalledTimes(2);
	expect(h.navigate.mock.calls).toEqual([['/birth-orders?orderId=9']]);
});

it('keeps the changes saved when only issuing fails', async () => {
	h.search = 'orderId=9';
	h.put.mockResolvedValueOnce({ data: { id: 9, code: 'PA-9' } });
	h.post.mockRejectedValueOnce(refusal({ message: 'La V-1 ya no está preñada.' }));

	await press('Guardar y emitir');

	expect(h.success.mock.calls).toEqual([['Borrador PA-9 actualizado']]);
	expect(h.error.mock.calls).toEqual([['La V-1 ya no está preñada.']]);
	expect(h.navigate).not.toHaveBeenCalled();
});

it('does not issue when saving the draft fails', async () => {
	h.search = 'orderId=9';
	h.put.mockRejectedValueOnce(new Error('Network Error'));

	await press('Guardar y emitir');

	expect(h.post).not.toHaveBeenCalled();
	expect(h.error.mock.calls).toEqual([['No se pudo guardar el borrador']]);
});

it('reopens a draft from the server when the screen is loaded without its state', () => {
	h.state = null;
	h.search = 'orderId=9';
	h.draft = {
		id: 9,
		code: 'PA-9',
		period_start: null,
		period_end: '2027-02-01',
		assignee: null,
		responsable: 'Ana',
		observations: null,
		animals: [
			{
				caravan_id: 77,
				identification: null,
				category_label: 'Vaca',
				current_batch_name: null,
				source_batch_name: 'Cría 2',
				estimated_due_date: null,
				gestation_stage: null,
				sires: [],
				status: 'PENDING',
				overdue_reported_at: '2027-01-01'
			}
		]
	};

	const nodes = draw();

	expect(nodes.find((n) => n.type === 'Summary')?.props).toMatchObject({
		start: {
			orderId: 9,
			orderCode: 'PA-9',
			motherIds: [77],
			header: { periodStart: '', periodEnd: '2027-02-01', employeeId: null, responsable: 'Ana', observations: '' }
		},
		batches: ['Cría 2']
	});
	expect(nodes.find((n) => n.type === 'Females')?.props.females).toEqual([
		{
			caravanId: 77,
			identification: '#77',
			categoryLabel: 'Vaca',
			batchName: 'Cría 2',
			dueDate: null,
			stage: null,
			sires: [],
			overdueReportedAt: null
		}
	]);
});

it('goes back to the start when there is nothing to confirm', () => {
	h.state = null;

	draw();

	expect(h.navigate).toHaveBeenCalledWith('/birth-orders/new', { replace: true });
});
