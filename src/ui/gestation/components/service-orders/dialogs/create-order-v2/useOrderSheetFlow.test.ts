/* Characterization of "Nueva orden" and "Registrar orden": what stops the sheet, what it sends and what it says. */
import { beforeEach, expect, it, vi } from 'vitest';
import type { Batch } from '@/core/batches/domain/entities/Batch';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	notice: vi.fn(),
	navigate: vi.fn(),
	invalidate: vi.fn(),
	close: vi.fn(),
	busy: undefined as Map<number, unknown> | undefined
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
vi.mock('react-router', () => ({ useNavigate: () => h.navigate }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));
vi.mock('notistack', () => ({
	useSnackbar: () => ({ enqueueSnackbar: (text: string, o: { variant: string }) => h.notice(o.variant, text) })
}));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));

import { render, settle, unmount } from '@/utils/testing/hookHarness';
import type { LotFemales, OrderSheetMode } from '@/core/service-orders/domain/entities/OrderSheet';
import { useCreateOrderV2Wizard } from './useCreateOrderV2Wizard';
import { useLotPlaces } from './useLotPlaces';
import type { OrderPostpartumRest } from './useOrderPostpartumRest';
import { useOrderSheetDetails } from './useOrderSheetDetails';
import { useOrderSheetFlow } from './useOrderSheetFlow';

const cows = (...ids: number[]) =>
	({
		serviceable: ids.map((id) => ({ id })),
		apt: [],
		excluded: [],
		pregnant: [],
		pendingTacto: []
	}) as unknown as LotFemales;

let mode: OrderSheetMode;
let rest: Partial<OrderPostpartumRest>;
let batches: Batch[];
let females: Map<number, LotFemales>;

const draw = () =>
	render(() => {
		const selection = useCreateOrderV2Wizard();
		const details = useOrderSheetDetails();
		const places = useLotPlaces();
		const flow = useOrderSheetFlow({
			open: true,
			mode,
			type: selection.serviceType,
			selection,
			details,
			batches,
			femalesByBatch: females,
			postpartumRest: rest as OrderPostpartumRest,
			places,
			onClose: h.close
		});

		return { selection, details, places, flow };
	});
type Sheet = ReturnType<typeof draw>;
/** Each step on a fresh render, as the user finds the screen. */
const does = (...steps: ((sheet: Sheet) => unknown)[]) => steps.forEach((step) => step(draw()));
const notices = () => h.notice.mock.calls.splice(0);
const proceed = () => {
	draw().flow.proceed();

	return notices().map(([, text]) => text)[0] ?? null;
};
const submit = async () => {
	await draw().flow.submit();
	await settle();
};

const pickVientres = (s: Sheet) => s.selection.toggleBatch(10, 'Vientres', [1, 2], 'complete');
const pickRecria = (s: Sheet) => s.selection.toggleBatch(11, 'Recría', [5], 'partial');
const place = (over: object = {}) => ({
	validate: () => null,
	validateAnswers: () => null,
	payload: () => ({}),
	takeServerErrors: () => false,
	summary: () => [],
	...over
});

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	mode = 'issue';
	rest = { blocks: false, accepted: false };
	batches = [{ id: 10 }, { id: 11 }] as Batch[];
	females = new Map([
		[10, cows(1, 2)],
		[11, cows(5, 6)]
	]);
	h.busy = undefined;
	h.post.mockResolvedValue({
		data: { orders: [{ id: 7, code: 'OS-7' }], planned: false, warnings: [] }
	});
});

it('starts one order per batch in a single request, each with its bulls and its place', async () => {
	h.post.mockResolvedValue({
		data: {
			orders: [
				{ id: 7, code: 'OS-7' },
				{ id: 8, code: 'OS-8' }
			],
			planned: false,
			warnings: ['Pocos toros']
		}
	});
	does(
		pickVientres,
		pickRecria,
		(s) => s.details.setBullsOf(10, [100]),
		(s) => s.details.setBullsOf(11, [101]),
		(s) => s.details.setBullsOf(11, (prev) => [...prev, 102]),
		(s) => s.details.toggleRotation(11, true),
		(s) => s.details.setObservations('  con lluvia '),
		(s) => s.details.setEmployeeId(4),
		(s) => s.places.register(10, place({ payload: () => ({ paddock_id: 3, place_decisions: [] }) }))
	);
	rest = { blocks: false, accepted: true };

	expect(draw().flow).toMatchObject({ submitLabel: 'Iniciar 2 servicios', planned: false, problems: [] });
	expect(draw().flow.placeLots.map((lot) => lot.batchId)).toEqual([10]);
	expect(proceed()).toBeNull();
	expect(draw().flow.confirming).toBe(true);

	await submit();

	expect(h.post.mock.calls).toEqual([
		[
			'/service-orders/issue',
			{
				service_method: 'NATURAL',
				start_date: '2026-12-20',
				end_date: '2027-03-20',
				observations: 'con lluvia',
				employee_id: 4,
				accept_not_rested: true,
				lots: [
					{
						batch_id: 10,
						service_type: 'single',
						is_controlled_service: false,
						male_caravan_ids: [100],
						paddock_id: 3,
						place_decisions: []
					},
					{
						batch_id: 11,
						service_type: 'rotation',
						is_controlled_service: true,
						male_caravan_ids: [101, 102],
						selected_female_caravan_ids: [5]
					}
				]
			}
		]
	]);
	expect(notices()).toEqual([
		['success', '2 servicios iniciados: OS-7, OS-8'],
		['warning', 'Pocos toros']
	]);
	expect(h.close).toHaveBeenCalledOnce();
	expect(h.navigate).not.toHaveBeenCalled();
	expect(h.invalidate.mock.calls.map(([filter]) => filter.queryKey[0])).toEqual([
		'service-orders',
		'batches',
		'caravans',
		'gestation'
	]);
});

it('says what still stops a new order, in reading order', () => {
	expect(proceed()).toBe('Elegí al menos un lote.');
	does((s) => s.selection.toggleBatch(11, 'Recría', [], 'partial'));
	expect(proceed()).toBe('Elegí al menos un vientre en Recría.');
	does((s) => s.selection.toggleCaravanInBatch(11, 5));
	expect(proceed()).toBe('Elegí al menos un toro para Recría.');
	does((s) => s.details.setStartDate(''));
	expect(proceed()).toBe('Indicá la fecha de inicio.');
	does(
		(s) => s.details.setStartDate('2026-12-20'),
		(s) => s.details.setEndDate('2026-12-19')
	);
	expect(proceed()).toBe('La fecha de fin no puede ser anterior a la de inicio.');
	does(
		(s) => s.details.setEndDate(''),
		(s) => s.details.setBullsOf(11, [101])
	);
	expect(proceed()).toBeNull();
	expect(draw().flow.confirming).toBe(true);
});

it('today asks for a closed order, empty females and free bulls; a future day does not', () => {
	does(pickVientres, (s) => s.details.setBullsOf(10, [100]));
	h.busy = new Map([[100, { identification: 'T-1', order_code: 'OS-2' }]]);
	expect(proceed()).toBe(
		'El toro T-1 está sirviendo en OS-2: quitalo de Vientres, o retiralo de esa orden antes. Con una fecha futura se puede planificar.'
	);
	females = new Map();
	expect(proceed()).toBe('Vientres no tiene vientres vacíos para iniciar hoy.');
	batches = [{ id: 10, unclosed_service_order: { code: 'OS-1' } }] as Batch[];
	expect(proceed()).toBe(
		'Vientres tiene la orden OS-1 sin cerrar: hay que cerrarla para iniciar otra. Con una fecha futura se puede planificar.'
	);

	does((s) => s.details.setStartDate('2026-12-21'));
	expect(draw().flow).toMatchObject({ planned: true, submitLabel: 'Planificar 1 orden', problems: [] });
	expect(proceed()).toBeNull();
});

it('a planned order says so', async () => {
	h.post.mockResolvedValue({ data: { orders: [{ id: 7, code: 'OS-7' }], planned: true, warnings: [] } });
	does(
		pickVientres,
		(s) => s.details.setBullsOf(10, [100, 101]),
		(s) => s.details.setStartDate('2027-01-10')
	);
	await submit();

	expect(h.post.mock.calls[0][1]).toMatchObject({
		start_date: '2027-01-10',
		end_date: '2027-04-10',
		lots: [{ service_type: 'multi' }]
	});
	expect(notices()).toEqual([['success', '1 orden planificada: OS-7']]);
});

it('AI sends the females picked with the semen planned, and goes on to its inseminations', async () => {
	does(
		(s) => s.selection.selectServiceType('AI'),
		(s) => s.selection.toggleBatch(10, 'Vientres', [1, 2], 'partial'),
		(s) => s.details.planSemen([1], 50),
		(s) => s.details.setEndDate('2026-12-01')
	);
	expect(proceed()).toBeNull();
	await submit();

	expect(h.post.mock.calls).toEqual([
		[
			'/service-orders/issue',
			{
				service_method: 'AI',
				start_date: '2026-12-20',
				end_date: null,
				observations: null,
				employee_id: null,
				accept_not_rested: false,
				lots: [
					{
						batch_id: 10,
						service_type: 'multi',
						is_controlled_service: false,
						male_caravan_ids: [],
						selected_female_caravan_ids: [1, 2],
						planned_semen: [{ female_caravan_id: 1, item_id: 50 }]
					}
				]
			}
		]
	]);
	expect(h.navigate.mock.calls).toEqual([['/gestation/service-orders/7/inseminations']]);
});

it('registers a service that ended, with the trip of each bull', async () => {
	mode = 'register';
	h.post.mockResolvedValue({ data: { orders: [{ id: 7, code: 'OS-7' }] } });
	does((s) => s.details.prepareFor(true, 9), pickVientres);

	expect(draw().flow.submitLabel).toBe('Registrar 1 orden');
	expect(proceed()).toBe('Indicá al menos un toro en Vientres.');
	does((s) => s.details.setEndDate('2026-12-21'));
	expect(proceed()).toBe('La fecha de fin no puede ser futura: si el servicio sigue, usá "Nueva orden".');
	does((s) => s.details.setEndDate(''));
	expect(proceed()).toBe('Indicá la fecha de fin.');
	does((s) => s.details.setEndDate('2026-09-01'));
	expect(proceed()).toBe('La fecha de inicio no puede ser posterior a la de fin.');
	does(
		(s) => s.details.setEndDate('2026-12-10'),
		(s) => s.details.addStay(10, 100, 'T-1', { batch_id: 20, current_batch_id: 10 } as never),
		(s) => s.details.addStay(10, 101, 'T-2', null)
	);
	expect(proceed()).toBe('Completá de dónde vino y adónde fue el toro T-2.');
	does(
		(s) => s.details.updateStay(10, 101, { originBatchId: 21, destinationBatchId: 22, retiredAt: '2026-11-01' }),
		(s) => s.details.setStartDate('2026-10-01')
	);
	expect(proceed()).toBeNull();
	rest = { blocks: true };
	await submit();

	const stay = { joined_at: '2026-10-01', retired_at: '2026-12-10' };
	expect(h.post.mock.calls).toEqual([
		[
			'/service-orders/register',
			{
				service_method: 'NATURAL',
				start_date: '2026-10-01',
				end_date: '2026-12-10',
				observations: null,
				employee_id: null,
				completed_by_employee_id: 9,
				lots: [
					{
						batch_id: 10,
						female_caravan_ids: [1, 2],
						bulls: [
							{ ...stay, male_caravan_id: 100, origin_batch_id: 20, destination_batch_id: 20 },
							{
								...stay,
								male_caravan_id: 101,
								origin_batch_id: 21,
								destination_batch_id: 22,
								retired_at: '2026-11-01'
							}
						]
					}
				]
			}
		]
	]);
	expect(notices()).toEqual([['success', '1 orden registrada: OS-7']]);
});

it('the place stops the sheet, and its questions and the postpartum rest stop the confirmation', async () => {
	const validateAnswers = vi.fn(() => 'Falta responder.');
	does(
		pickVientres,
		(s) => s.details.setBullsOf(10, [100]),
		(s) => s.places.register(10, place({ validate: () => 'Elegí el potrero del servicio.' }))
	);
	expect(proceed()).toBe('Vientres: Elegí el potrero del servicio.');
	expect(draw().flow.confirming).toBe(false);

	does((s) => s.places.register(10, place({ validateAnswers })));
	rest = { blocks: true };
	await submit();
	expect(notices()).toEqual([
		[
			'warning',
			'Hay vientres que no llegan a estar aptos en este servicio: marcá la casilla para incluirlos igual, o sacalos del lote.'
		]
	]);
	rest = { blocks: false };
	await submit();
	expect(notices()).toEqual([['warning', 'Vientres: Falta responder.']]);
	expect(h.post).not.toHaveBeenCalled();
});

it('a refusal names the batch and goes back to the sheet, unless it is a question of the place', async () => {
	const takeServerErrors = vi.fn((_: object) => false);
	does(
		pickVientres,
		(s) => s.details.setBullsOf(10, [100]),
		(s) => s.places.register(10, place({ takeServerErrors }))
	);
	const refuse = async (data: object | undefined) => {
		h.post.mockRejectedValueOnce(data ? { response: { data } } : new Error('red'));
		draw().flow.proceed();
		await submit();

		const { errorLines, confirming } = draw().flow;

		return { errorLines, confirming, said: notices() };
	};
	const errors = { 'lots.0.male_caravan_ids': ['El toro no está libre.'], start_date: ['Fecha inválida.'] };

	expect(await refuse({ message: 'Hay datos para corregir.', errors })).toEqual({
		errorLines: ['Vientres: El toro no está libre.', 'Fecha inválida.'],
		confirming: false,
		said: [['error', 'Hay datos para corregir.']]
	});
	expect(takeServerErrors.mock.calls).toEqual([[{ male_caravan_ids: ['El toro no está libre.'] }]]);

	takeServerErrors.mockReturnValue(true);
	const question = { 'lots.0.place_decisions.X': ['Falta.'] };
	expect(await refuse({ message: 'Falta una respuesta.', errors: question })).toMatchObject({ confirming: true });

	expect(await refuse(undefined)).toEqual({
		errorLines: [],
		confirming: true,
		said: [['error', 'No se pudo guardar la orden.']]
	});
	expect(h.close).not.toHaveBeenCalled();
});
