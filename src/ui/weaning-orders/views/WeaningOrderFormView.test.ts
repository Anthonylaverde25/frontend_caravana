/* Characterization of the `…/confirm` screens: they send the same as the confirmation window. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	put: vi.fn(),
	navigate: vi.fn(),
	success: vi.fn(),
	error: vi.fn(),
	state: null as unknown,
	search: '',
	draft: undefined as unknown
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(() => undefined));
vi.mock('react-router', () => ({
	useNavigate: () => h.navigate,
	useLocation: () => ({ state: h.state, pathname: '/weaning-orders/new/confirm' }),
	useSearchParams: () => [new URLSearchParams(h.search)]
}));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { success: h.success, error: h.error, warning: vi.fn() } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post, put: h.put } }));
vi.mock('@/features/batches/hooks/useBatches', () => ({ useBatches: () => ({ data: [] }) }));
vi.mock('@/features/gestation/hooks/useBirthHistory', () => ({
	useBirthHistory: () => ({ data: [], isLoading: false })
}));
vi.mock('@/features/weaning-orders/hooks/useWeaningOrder', () => ({ useWeaningOrder: () => ({ data: h.draft }) }));
vi.mock('@mui/material', () => ({
	Alert: 'Alert',
	Box: 'Box',
	Button: 'Button',
	CircularProgress: 'CircularProgress',
	Stack: 'Stack'
}));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/components/ViewLayout', () => ({ default: 'ViewLayout' }));
vi.mock('../components/confirm/WeaningOrderSummaryCard', () => ({ default: 'Summary' }));
vi.mock('../components/form/WeaningCalvesSection', () => ({ default: 'Calves' }));

import { render, settle, unmount } from '@/utils/testing/hookHarness';
import { WeaningOrderFormView } from './WeaningOrderFormView';

interface Node {
	type: unknown;
	props: Record<string, unknown> & { children?: unknown };
}

const nodes = (node: unknown): Node[] => {
	if (Array.isArray(node)) return node.flatMap(nodes);

	if (!node || typeof node !== 'object') return [];

	return [node as Node, ...nodes((node as Node).props?.children)];
};
const textOf = (children: unknown): string => (Array.isArray(children) ? children.join('') : String(children));
const draw = (mode: 'order' | 'register') =>
	nodes(render(() => (WeaningOrderFormView as (props: object) => unknown)({ mode })));
/** The first draw applies what it starts from; the next ones show it. */
const press = async (mode: 'order' | 'register', label: string) => {
	draw(mode);
	const button = draw(mode).find((n) => n.type === 'Button' && textOf(n.props.children) === label);
	(button?.props.onClick as () => void)();
	await settle();
};

const start = {
	calfIds: [1],
	destinationMode: 'single',
	destinations: [{ key: 'a', kind: 'existing', batchId: 30, name: '', isConfined: null }],
	header: {
		weaningDate: '2026-12-20',
		weaningType: 'EARLY',
		employeeId: 7,
		completedByEmployeeId: 8,
		responsable: '',
		observations: ''
	},
	categoryMode: 'KEEP'
};
const refusal = (data: unknown) => ({ response: { status: 422, data } });

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	Object.assign(h, { state: start, search: '', draft: undefined });
});

it('creates the order issued', async () => {
	h.post.mockResolvedValueOnce({ data: { id: 5, code: 'DS-5', status: 'ISSUED' } });

	await press('order', 'Crear y emitir orden');

	expect(h.post.mock.calls).toEqual([
		['/weaning-orders', expect.objectContaining({ issue: true, weaning_date: '2026-12-20', employee_id: 7 })]
	]);
	expect(h.navigate.mock.calls).toEqual([['/weaning-orders?orderId=5']]);
});

it('opens a draft by its address, saves it and issues it', async () => {
	Object.assign(h, {
		state: null,
		search: 'orderId=9',
		draft: {
			id: 9,
			code: 'DS-9',
			destination_mode: 'per_animal',
			category_mode: 'KEEP',
			weaning_date: '2026-12-10',
			weaning_type: null,
			assignee: null,
			completed_by: null,
			responsable: 'Juan',
			observations: null,
			destinations: [],
			animals: [{ caravan_id: 1, destination_key: null, target_category_id: null, target_subcategory_id: null }]
		}
	});
	h.put.mockResolvedValueOnce({ data: { id: 9, code: 'DS-9' } });
	h.post.mockResolvedValueOnce({ data: { id: 9, code: 'DS-9' } });

	await press('order', 'Guardar y emitir');

	expect(h.put.mock.calls).toEqual([
		[
			'/weaning-orders/9',
			{
				destination_mode: 'per_animal',
				category_mode: 'KEEP',
				weaning_date: '2026-12-10',
				weaning_type: null,
				employee_id: null,
				responsable: 'Juan',
				observations: null,
				destinations: [],
				animals: [
					{ caravan_id: 1, destination_key: null, target_category_id: null, target_subcategory_id: null }
				],
				issue: false
			}
		]
	]);
	expect(h.post.mock.calls.map(([url]) => url)).toEqual(['/weaning-orders/9/issue']);
	expect(h.success.mock.calls).toEqual([['Borrador DS-9 actualizado'], ['Orden DS-9 emitida']]);
	expect(h.navigate.mock.calls).toEqual([['/weaning-orders?orderId=9']]);
});

it('registers the weaning', async () => {
	h.post.mockResolvedValueOnce({ data: { order: { id: 5, code: 'DS-5', weaned_head_count: 1 }, warnings: [] } });

	await press('register', 'Registrar destete de 1 cría(s)');

	expect(h.post.mock.calls).toEqual([
		['/weaning-orders/register', expect.objectContaining({ completed_by_employee_id: 8 })]
	]);
	expect(h.navigate.mock.calls).toEqual([['/weaning-orders?orderId=5']]);
});

it('executes the order the calves come from and goes back', async () => {
	h.state = {
		...start,
		sourceOrder: { id: 9, code: 'DS-9', plannedDestinations: 'single|b30', plannedType: 'EARLY' },
		returnTo: '/gestation/calves'
	};
	h.post.mockResolvedValueOnce({ data: { data: { weaning_order: null } } });

	await press('register', 'Registrar 1 destetada(s)');

	expect(h.post.mock.calls[0][0]).toBe('/weaning-orders/9/execute');
	expect(h.success.mock.calls).toEqual([['Destete registrado']]);
	expect(h.navigate.mock.calls).toEqual([['/gestation/calves']]);
});

it('gives the grid the words of the server, calf by calf', async () => {
	h.post.mockRejectedValueOnce(
		refusal({ row_errors: [{ caravana: 'dst-06', errors: [{ code: 'X', message: "'DST-06': falta el peso." }] }] })
	);

	await press('register', 'Registrar destete de 1 cría(s)');

	expect(h.error).not.toHaveBeenCalled();
	expect(h.navigate).not.toHaveBeenCalled();
	expect(draw('register').find((n) => n.type === 'Calves')?.props.errorsByTag).toEqual({
		'DST-06': ["'DST-06': falta el peso."]
	});
});

it('leaves the grid unmarked when only issuing the draft fails', async () => {
	h.search = 'orderId=9';
	h.put.mockResolvedValueOnce({ data: { id: 9, code: 'DS-9' } });
	h.post.mockRejectedValueOnce(
		refusal({ row_errors: [{ caravana: 'DST-06', errors: [{ code: 'X', message: 'Ya no está al pie.' }] }] })
	);

	await press('order', 'Guardar y emitir');

	expect(h.error.mock.calls).toEqual([['DST-06: Ya no está al pie.']]);
	expect(draw('order').find((n) => n.type === 'Calves')?.props.errorsByTag).toEqual({});
});

it('goes back to the start when there is nothing to confirm', () => {
	h.state = null;

	draw('register');

	expect(h.navigate.mock.calls).toEqual([['/weaning-orders/register', { replace: true }]]);
});
