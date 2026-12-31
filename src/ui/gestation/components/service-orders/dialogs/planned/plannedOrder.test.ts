/* Characterization of a planned order: what "Editar" and "Iniciar" ask, send and say. */
import { beforeEach, expect, it, vi } from 'vitest';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	patch: vi.fn(),
	notice: vi.fn(),
	toast: vi.fn(),
	toastError: vi.fn(),
	toastWarning: vi.fn(),
	invalidate: vi.fn(),
	close: vi.fn(),
	busy: undefined as Map<number, unknown> | undefined,
	caravans: [] as object[],
	health: [] as object[],
	step: {} as Record<string, unknown>,
	stepOptions: vi.fn()
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => ({
	...(await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate),
	useQuery: () => ({ data: h.busy }),
	keepPreviousData: undefined
}));
vi.mock('react-router', () => ({ useNavigate: vi.fn(), useLocation: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: h.toast, error: h.toastError, warning: h.toastWarning } }));
vi.mock('notistack', () => ({
	useSnackbar: () => ({ enqueueSnackbar: (text: string, o: { variant: string }) => h.notice(o.variant, text) })
}));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post, patch: h.patch } }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/features/caravans/hooks/useCaravans', () => ({ useCaravans: () => ({ data: h.caravans }) }));
vi.mock('@/features/gestation/hooks/usePreServiceBulls', () => ({ usePreServiceBulls: () => ({ data: h.health }) }));
vi.mock('@/ui/gestation/components/service-place/useServicePlaceStep', () => ({
	useServicePlaceStep: (options: object) => {
		h.stepOptions(options);

		return h.step;
	}
}));
vi.mock('@/ui/gestation/components/service-place/PlanDifferencesPanel', () => ({ default: 'Differences' }));
vi.mock('@/ui/gestation/components/service-place/ServicePlaceSection', () => ({ default: 'Place' }));
vi.mock('@/ui/gestation/components/service-verification/ServiceVerificationDialog', () => ({
	default: 'Verification'
}));
vi.mock('@/ui/gestation/components/service-verification/VerificationQuestions', () => ({ default: 'Questions' }));
vi.mock('@/components/employees/EmployeeAssigneeSelect', () => ({ default: 'Employee' }));

import { type DrawnNode, nodesOf, render, settle, unmount } from '@/utils/testing/hookHarness';
import EditPlannedOrderDialog from './EditPlannedOrderDialog';
import StartPlannedOrderDialog from './StartPlannedOrderDialog';

type Dialog = (props: { order: ServiceOrder; open: boolean; onClose: () => void }) => unknown;

const plan = {
	id: 7,
	code: 'OS-7',
	service_method: 'NATURAL',
	planned_start_date: '2026-12-15',
	planned_end_date: '2027-03-15',
	observations: 'antes',
	male_caravan_ids: [100, 101],
	is_controlled_service: false,
	assignee: { id: 4 }
} as ServiceOrder;
let dialog: Dialog;
let order: ServiceOrder;

const draw = () => nodesOf(render(() => dialog({ order, open: true, onClose: h.close })));
const find = (test: (node: DrawnNode) => boolean) => draw().find(test)?.props as Record<string, never>;
const byLabel = (label: string) => find((n) => n.props.label === label) as unknown as Record<string, unknown>;
const byType = (type: string) => find((n) => n.type === type) as unknown as Record<string, never>;
const write = (label: string, value: string) => (byLabel(label).onChange as (e: object) => void)({ target: { value } });
const press = async (text: string) => {
	(find((n) => n.props.children === text && 'onClick' in n.props).onClick as () => void)();
	await settle();

	return h.notice.mock.calls.splice(0);
};
const open = (which: Dialog, over: object = {}) => {
	unmount();
	dialog = which;
	order = { ...plan, ...over } as ServiceOrder;
	draw();
};

beforeEach(() => {
	vi.resetAllMocks();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	h.busy = new Map();
	h.caravans = [];
	h.health = [];
	h.step = {
		place: { mode: 'WHERE_BATCH_IS' },
		choose: vi.fn(),
		review: { data: undefined, refetch: vi.fn() },
		questions: [],
		reading: null,
		decisions: { takeServerErrors: vi.fn(() => false), reset: vi.fn() },
		validatePlace: vi.fn(() => null),
		validate: vi.fn(() => null),
		payload: vi.fn(() => ({ paddock_id: 3, place_decisions: [] }))
	};
	h.post.mockResolvedValue({ data: { order: {}, warnings: ['Pocos toros'] } });
	h.patch.mockResolvedValue({ data: { order: {}, warnings: ['Pocos toros'] } });
});

it('edits the plan with what is written, and asks for its start', async () => {
	open(EditPlannedOrderDialog);
	expect([byLabel('Inicio previsto').value, byLabel('Fin previsto').value]).toEqual(['2026-12-15', '2027-03-15']);

	write('Inicio previsto', '');
	expect(await press('Guardar')).toEqual([['warning', 'Indicá la fecha de inicio.']]);
	expect(h.patch).not.toHaveBeenCalled();

	write('Inicio previsto', '2026-12-25');
	write('Observaciones', '  ');
	h.step.validate = () => 'Falta responder.';
	expect(await press('Guardar')).toEqual([['warning', 'Falta responder.']]);

	h.step.validate = () => null;
	expect(await press('Guardar')).toEqual([
		['success', 'Orden OS-7 actualizada'],
		['warning', 'Pocos toros']
	]);
	expect(h.patch.mock.calls).toEqual([
		[
			'/service-orders/7/planned',
			{
				start_date: '2026-12-25',
				end_date: '2027-03-25',
				observations: null,
				employee_id: 4,
				male_caravan_ids: [100, 101],
				place_decisions: []
			}
		]
	]);
	expect(h.close).toHaveBeenCalledOnce();
	expect(h.invalidate).toHaveBeenCalledTimes(4);
});

it('offers the bulls that can breed, and an AI plan has neither bulls nor end', () => {
	h.caravans = [
		{ id: 100, sex: 'M', category_name: 'Toro Reproductor', identification: 'T-1' },
		{ id: 5, sex: 'H', category_name: 'Vaca Adulta', identification: 'V-1' }
	];
	open(EditPlannedOrderDialog);
	const bulls = find((n) => Boolean(n.props.multiple)) as unknown as { options: { id: number }[]; value: object[] };
	expect([bulls.options.every(({ id }) => id !== 5), bulls.options.length === bulls.value.length]).toEqual([
		true,
		true
	]);

	open(EditPlannedOrderDialog, { service_method: 'AI', planned_end_date: null });
	expect([byLabel('Fin previsto'), find((n) => Boolean(n.props.multiple))]).toEqual([undefined, undefined]);
});

it('a refused edit stays open and marks its questions', async () => {
	const errors = { 'place_decisions.X': ['Falta.'] };
	open(EditPlannedOrderDialog);
	h.patch.mockRejectedValueOnce({ response: { data: { message: 'La orden ya empezó.', errors } } });
	expect(await press('Guardar')).toEqual([['error', 'La orden ya empezó.']]);
	expect((h.step.decisions as { takeServerErrors: unknown }).takeServerErrors).toHaveBeenLastCalledWith(errors);

	h.patch.mockRejectedValueOnce(new Error('red'));
	expect(await press('Guardar')).toEqual([['error', 'No se pudo actualizar la orden.']]);
	expect(h.close).not.toHaveBeenCalled();
});

it('starts on the planned day, or today when it is still ahead, with its place', async () => {
	open(StartPlannedOrderDialog);
	expect(byLabel('Fecha real de inicio').value).toBe('2026-12-15');

	expect(await press('Iniciar')).toEqual([
		['success', 'Orden OS-7 iniciada'],
		['warning', 'Pocos toros']
	]);
	expect(h.post.mock.calls).toEqual([
		['/service-orders/7/start', { start_date: '2026-12-15', paddock_id: 3, place_decisions: [] }]
	]);

	open(StartPlannedOrderDialog, { planned_start_date: '2027-01-05' });
	expect(byLabel('Fecha real de inicio').value).toBe('2026-12-20');
	write('Fecha real de inicio', '');
	expect(await press('Iniciar')).toEqual([['warning', 'Indicá la fecha real de inicio.']]);
});

it('an earlier start asks when the service ends, and only a moved end is sent', async () => {
	const early = { planned_start_date: '2027-01-05', planned_end_date: '2027-04-05' };
	const question = () =>
		find((n) => 'early' in n.props) as unknown as { onAnswer: (a: string) => void; error: string | null };
	open(StartPlannedOrderDialog);
	expect(question()).toBeUndefined();

	open(StartPlannedOrderDialog, early);
	expect(question()).toMatchObject({
		answer: null,
		early: {
			daysEarlier: 16,
			plannedEnd: '2027-04-05',
			daysToPlannedEnd: 106,
			shiftedEnd: '2027-03-20',
			plannedDays: 90
		}
	});
	expect(await press('Iniciar')).toEqual([['warning', 'Elegí cuándo termina el servicio.']]);
	expect([question().error, h.post.mock.calls]).toEqual(['Elegí cuándo termina el servicio.', []]);

	question().onAnswer('SHIFT');
	expect(question().error).toBeNull();
	write('Fecha real de inicio', '2026-12-19');
	expect(question()).toMatchObject({ answer: null, early: { shiftedEnd: '2027-03-19' } });

	question().onAnswer('SHIFT');
	await press('Iniciar');
	question().onAnswer('KEEP');
	await press('Iniciar');
	expect(h.post.mock.calls.map(([, body]) => body.end_date)).toEqual(['2027-03-19', undefined]);

	open(StartPlannedOrderDialog, { ...early, planned_end_date: null });
	expect(question()).toBeUndefined();
});

it('AI and controlled service only send the day', async () => {
	open(StartPlannedOrderDialog, { service_method: 'AI' });
	await press('Iniciar');
	open(StartPlannedOrderDialog, { is_controlled_service: true });
	await press('Iniciar');

	expect(h.post.mock.calls.map(([, body]) => body)).toEqual([
		{ start_date: '2026-12-15' },
		{ start_date: '2026-12-15' }
	]);
	expect((h.step.validatePlace as ReturnType<typeof vi.fn>).mock.calls).toEqual([]);
});

it('a bull no longer fit is taken out or replaced before starting', async () => {
	const unfit = (id: number) => ({ code: 'BULL_NOT_FIT', bull: { id, tag: `T-${id}` } });
	const answer = (id: number, value: unknown) =>
		(byType('Differences').onBullAnswer as (id: number, value: unknown) => void)(id, value);
	h.step.review = { data: { plan_differences: [unfit(100), unfit(101)] } };
	open(StartPlannedOrderDialog);

	expect(await press('Iniciar')).toEqual([['warning', 'Sacalo de la orden o cambialo por otro toro.']]);
	expect(Object.keys(byType('Differences').errors)).toEqual(['bull:100', 'bull:101']);

	answer(100, 'REMOVE');
	expect(Object.keys(byType('Differences').errors)).toEqual(['bull:101']);
	answer(101, 'REMOVE');
	expect(await press('Iniciar')).toEqual([['warning', 'La orden se queda sin toros: cambiá alguno por otro toro.']]);

	answer(101, 105);
	expect(byType('Differences').maleIds).toEqual([105]);
	await press('Iniciar');
	expect(h.post.mock.calls[0][1]).toMatchObject({ male_caravan_ids: [105] });
});

it('goes to the planned paddock when the batch moved', () => {
	h.step.review = { data: { plan_differences: [{ code: 'PADDOCK', planned: { id: 6, name: 'Sur' } }] } };
	open(StartPlannedOrderDialog);

	expect((h.step.choose as ReturnType<typeof vi.fn>).mock.calls).toEqual([[{ mode: 'PADDOCK', paddockId: 6 }]]);
	expect(byType('Place').hideChoice).toBe(true);
});

it('questions open the verification, and a refusal is said', async () => {
	open(StartPlannedOrderDialog);
	h.step.questions = [{ key: 'X' }];
	expect(await press('Iniciar')).toEqual([]);
	expect(h.post).not.toHaveBeenCalled();
	const { verification } = byType('Verification') as unknown as {
		verification: { open: boolean; confirm: () => void };
	};
	expect(verification.open).toBe(true);

	const errors = { 'place_decisions.X': ['Falta.'] };
	h.post.mockRejectedValueOnce({ response: { data: { message: 'El toro está en otra orden.', errors } } });
	verification.confirm();
	await settle();
	expect(h.notice.mock.calls.splice(0)).toEqual([['error', 'El toro está en otra orden.']]);
	expect((h.step.decisions as { takeServerErrors: unknown }).takeServerErrors).toHaveBeenLastCalledWith(errors);

	h.step.questions = [];
	h.post.mockRejectedValueOnce(new Error('red'));
	expect(await press('Iniciar')).toEqual([['error', 'No se pudo iniciar la orden.']]);
	expect(h.close).not.toHaveBeenCalled();
});
