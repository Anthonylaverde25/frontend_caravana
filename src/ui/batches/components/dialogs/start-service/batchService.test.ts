/* Characterization of a service started from a batch or a paddock, and of «Pasar a Recría». */
import { beforeEach, expect, it, vi } from 'vitest';

process.env.TZ = 'America/Argentina/Buenos_Aires';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	notice: vi.fn(),
	navigate: vi.fn(),
	invalidate: vi.fn(),
	close: vi.fn(),
	done: vi.fn(),
	placeAsked: vi.fn(),
	takeErrors: vi.fn(),
	caravans: [] as object[],
	batches: [] as object[],
	owing: new Map<number, object>(),
	rest: new Map<number, object>()
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => ({
	...(await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate),
	useQuery: () => ({ data: undefined }),
	keepPreviousData: undefined
}));
vi.mock('react-router', () => ({ useNavigate: () => h.navigate }));
vi.mock('notistack', () => ({
	useSnackbar: () => ({ enqueueSnackbar: (text: string, o: { variant: string }) => h.notice(o.variant, text) })
}));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/features/caravans/hooks/useCaravans', () => ({
	useCaravans: () => ({ data: h.caravans, isLoading: false })
}));
vi.mock('@/features/batches/hooks/useBatches', () => ({ useBatches: () => ({ data: h.batches }) }));
vi.mock('@/features/batches/hooks/useOwnActiveBatches', () => ({
	useOwnActiveBatches: () => ({ batches: h.batches })
}));
vi.mock('@/features/batch-types/hooks/useBatchTypes', () => ({
	useBatchTypes: () => ({
		data: [
			{ id: 1, name: 'Vaquillonas', accepted_categories: [{ category_id: 2, subcategory_id: null }] },
			{ id: 2, name: 'Reposición', accepted_categories: [{ category_id: 2, subcategory_id: 21 }] }
		]
	})
}));
vi.mock('@/features/categories/hooks/useAnimalCategories', () => ({
	useAnimalCategories: () => ({
		getCategoryByCode: () => ({ id: 2, subcategories: [{ id: 21, code: 'REPOSICION' }] })
	})
}));
vi.mock('@/features/semen/hooks/useSemenOptions', () => ({
	useSemenOptions: () => ({ options: [], byId: new Map() })
}));
vi.mock('@/features/gestation/hooks/useServiceOrderIssuance', () => ({
	usePendingTactoFemales: () => ({ data: h.owing }),
	useBusyBulls: () => ({ data: new Map() })
}));
vi.mock('@/features/gestation/hooks/usePostpartumRest', () => ({
	usePostpartumRest: () => ({ byFemale: h.rest, restDays: 45 })
}));
vi.mock('@/ui/gestation/components/service-place/useServicePlaceStep', () => ({
	useServicePlaceStep: (options: object) => {
		h.placeAsked(options);

		return {
			questions: [],
			validatePlace: () => null,
			validate: () => null,
			payload: () => ({ paddock_id: 5, place_decisions: [] }),
			decisions: { takeServerErrors: h.takeErrors },
			review: { refetch: vi.fn() }
		};
	}
}));
vi.mock('@/components/FullScreenEntryBar', () => ({ default: 'Bar' }));
vi.mock('@/ui/gestation/components/service-place/ServicePlaceSection', () => ({ default: 'Place' }));
vi.mock('@/ui/gestation/components/service-verification/ServiceVerificationDialog', () => ({
	default: 'Verification'
}));
vi.mock('@/ui/gestation/components/service-verification/answerLabel', () => ({
	answerLabel: (a: string) => a
}));
vi.mock('../../details/BatchQuickTransferDialog', () => ({ default: 'Transfer' }));
vi.mock('./StartBatchFemalesStep', () => ({ StartBatchFemalesStep: 'Females' }));
vi.mock('./StartBatchSiresStep', () => ({ StartBatchSiresStep: 'Sires' }));
vi.mock('./StartBatchParametersStep', () => ({ StartBatchParametersStep: 'Parameters' }));
vi.mock('./AiParametersStep', () => ({ default: 'AiParameters' }));
vi.mock('./StartServiceFooter', () => ({ default: 'Footer' }));
vi.mock('@/ui/paddocks/components/release-bulls/ReleaseBullsBatchesSection', () => ({ default: 'Batches' }));
vi.mock('@/ui/paddocks/components/release-bulls/ReleaseBullsContextCard', () => ({ default: 'Context' }));
vi.mock('@/ui/paddocks/components/release-bulls/ReleaseBullsServiceCard', () => ({ default: 'Service' }));
vi.mock('@/ui/paddocks/components/release-bulls/ReleaseBullsSiresSection', () => ({ default: 'Sires' }));
vi.mock('@/ui/paddocks/components/release-bulls/ReleaseBullsStatus', () => ({ default: 'Status' }));
vi.mock('../../pass-to-growing/PassToGrowingHeifers', () => ({ default: 'Heifers' }));
vi.mock('../../pass-to-growing/PassToGrowingTargetField', () => ({ default: 'Target' }));

import { entered, nodesOf, render, settle, textOf, unmount } from '@/utils/testing/hookHarness';
import type { ReleaseBullsWizard } from '@/ui/paddocks/components/release-bulls/useReleaseBullsWizard';
import ReleaseBullsDialog from '@/ui/paddocks/components/release-bulls/ReleaseBullsDialog';
import PassToGrowingDialog from '../../pass-to-growing/PassToGrowingDialog';
import type { PassToGrowing } from '../../pass-to-growing/usePassToGrowing';
import StartBatchServiceDialog from '../StartBatchServiceDialog';

type Props = Record<string, never>;

let component: () => unknown;

const draw = () => {
	render(component);
	render(component);

	return nodesOf(render(component));
};
const part = (type: string) => draw().find((n) => n.type === type)?.props as unknown as Props | undefined;
const does = (type: string, handler: string, ...args: unknown[]) =>
	(part(type)![handler] as unknown as (...a: unknown[]) => void)(...args);
const notices = () => h.notice.mock.calls.splice(0);
const next = async () => {
	does('Footer', 'onNext');
	await settle();

	return notices();
};
const sent = () => h.post.mock.calls.splice(0);
const invalidated = () => h.invalidate.mock.calls.map(([filter]) => (filter as { queryKey: string[] }).queryKey[0]);
const ids = (list: unknown) => (list as { id: number }[]).map((c) => c.id);

const cow = (id: number, over: object = {}) => ({
	id,
	sex: 'H',
	batch_id: 10,
	category_name: 'Vaca',
	category_code: 'VACA',
	category: null,
	is_reproductive_category: true,
	is_breeding_eligible: true,
	active_gestation: null,
	lineage: null,
	...over
});
const batch = (id: number, over: object = {}) => ({
	id,
	name: `Lote ${id}`,
	is_active: true,
	current_paddock: { id: 5 },
	activity_code: 'CRIA',
	activity_name: 'Cría',
	canEnterService: () => true,
	entersServiceAsWhole: () => false,
	hasUnclosedServiceOrder: () => false,
	...over
});
const refusal = (message?: string, errors?: object) => ({ response: { data: { message, errors } } });

beforeEach(() => {
	vi.resetAllMocks();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	h.owing = new Map();
	h.rest = new Map();
	h.caravans = [
		cow(1),
		cow(2, { is_breeding_eligible: false }),
		cow(3, { active_gestation: { id: 1 } }),
		cow(4, { sex: 'F' }),
		cow(5),
		cow(6, { is_reproductive_category: false }),
		cow(7, { batch_id: 11 }),
		cow(20, { sex: 'M', batch_id: 90 }),
		cow(21, { sex: 'MACHO', batch_id: 90 }),
		cow(22, { sex: 'M', is_reproductive_category: false })
	];
	h.batches = [batch(10), batch(11)];
	h.post.mockResolvedValue({ data: { id: 77, service_method: 'NATURAL' } });
});

/* «Iniciar servicio», from the batch */

const starting = (props: object = {}) => {
	unmount();
	component = () =>
		(StartBatchServiceDialog as (p: object) => unknown)({
			open: true,
			onClose: h.close,
			onSuccess: h.done,
			batch: { id: 10, name: 'Vientres' },
			...props
		});
	draw();
};

it('exposes every empty female of the batch to the bulls chosen', async () => {
	h.owing.set(5, {});
	starting();
	expect([
		ids(part('Females')!.serviceableFemales),
		part('Females')!.selectedFemaleIds,
		part('Females')!.pregnantCount
	]).toEqual([[1, 2, 4, 5], [1, 4], 2]);
	expect(await next()).toEqual([]);
	expect(ids(part('Sires')!.availableMales)).toEqual([20, 21]);
	expect(await next()).toEqual([['warning', 'Seleccioná al menos un toro.']]);
	does('Sires', 'setSelectedMaleIds', [20]);
	expect(await next()).toEqual([]);
	expect([part('Parameters')!.serviceType, part('Parameters')!.femaleCount]).toEqual(['single', 4]);
	expect([part('Parameters')!.plannedStartDate, part('Parameters')!.plannedEndDate]).toEqual([
		'2026-12-20',
		'2027-03-20'
	]);
	does('Parameters', 'setPlannedStartDate', '');
	expect(await next()).toEqual([['warning', 'Indicá la fecha de inicio del servicio.']]);
	does('Parameters', 'setPlannedStartDate', '2026-12-18');
	does('Parameters', 'setPlannedEndDate', '2027-02-18');
	does('Parameters', 'setObservations', 'ojo');
	expect(await next()).toEqual([]);
	expect(part('Place')).toBeDefined();
	expect(await next()).toEqual([['success', 'Servicio iniciado sobre el lote']]);
	expect(sent()).toEqual([
		[
			'/batches/10/start-service',
			{
				male_caravan_ids: [20],
				is_controlled_service: false,
				selected_female_caravan_ids: undefined,
				planned_start_date: '2026-12-18',
				planned_end_date: '2027-02-18',
				service_type: 'single',
				observations: 'ojo',
				paddock_id: 5,
				place_decisions: [],
				accept_not_rested: false
			}
		]
	]);
	expect(invalidated()).toEqual(['batches', 'service-orders', 'caravans', 'gestation', 'paddocks', 'males-at-risk']);
	expect([h.close.mock.calls.length, h.done.mock.calls.length, h.navigate.mock.calls.length]).toEqual([1, 1, 0]);
});

it('takes the females picked in a controlled service, with no place to review', async () => {
	starting({ preset: { maleIds: [20, 21], startDate: '2026-12-15' } });
	does('Females', 'setIsControlledService', true);
	does('Females', 'setSelectedFemaleIds', []);
	expect(await next()).toEqual([['warning', 'No hay vientres vacíos para el servicio.']]);
	does('Females', 'setSelectedFemaleIds', [1, 2]);
	await next();
	expect(part('Sires')!.selectedMaleIds).toEqual([20, 21]);
	await next();
	expect([
		part('Parameters')!.serviceType,
		part('Parameters')!.plannedStartDate,
		part('Parameters')!.plannedEndDate
	]).toEqual(['multi', '2026-12-15', '2027-03-15']);
	expect(h.placeAsked.mock.lastCall![0]).toMatchObject({
		enabled: true,
		batchId: 10,
		maleIds: [20, 21],
		serviceMethod: 'NATURAL',
		pickedFemaleIds: [1, 2]
	});
	does('Parameters', 'setServiceType', 'rotation');
	await next();
	expect(sent()[0][1]).toMatchObject({
		is_controlled_service: true,
		selected_female_caravan_ids: [1, 2],
		service_type: 'rotation'
	});
});

it('plans the semen of each female and goes to load the inseminations of today', async () => {
	h.post.mockResolvedValue({ data: { id: 78, service_method: 'AI' } });
	starting();
	does('Females', 'onMethodChange', 'AI');

	const plan = (females: number[], item: number | null) =>
		(part('Females')!.semen as unknown as { onPlan: (a: number[], b: number | null) => void }).onPlan(
			females,
			item
		);

	plan([1, 4], 9);
	plan([5], 8);
	plan([4], null);
	expect((part('Females')!.semen as unknown as { plannedStraws: object }).plannedStraws).toEqual({ 9: 1, 8: 1 });
	await next();
	expect(part('AiParameters')!.femaleCount).toBe(3);
	does('AiParameters', 'setPlannedStartDate', '');
	expect(await next()).toEqual([['warning', 'Indicá la fecha de inicio del servicio.']]);
	does('AiParameters', 'setPlannedStartDate', '2026-12-20');
	expect(await next()).toEqual([['success', 'Servicio de IA iniciado sobre el lote']]);
	expect(sent()[0][1]).toEqual({
		service_method: 'AI',
		male_caravan_ids: [],
		selected_female_caravan_ids: [1, 4, 5],
		planned_semen: [
			{ female_caravan_id: 1, item_id: 9 },
			{ female_caravan_id: 5, item_id: 8 }
		],
		planned_start_date: '2026-12-20',
		observations: '',
		paddock_id: 5,
		place_decisions: [],
		accept_not_rested: false
	});
	expect(h.navigate).toHaveBeenCalledWith('/gestation/service-orders/78/inseminations');

	h.navigate.mockClear();
	starting();
	does('Females', 'onMethodChange', 'AI');
	await next();
	does('AiParameters', 'setPlannedStartDate', '2026-12-21');
	await next();
	expect(h.navigate).not.toHaveBeenCalled();
});

it('says why the start was refused and hands the objections to the questions of the place', async () => {
	starting({ preset: { maleIds: [20], startDate: '2026-12-15' } });
	await next();
	await next();
	await next();

	const errors = { 'place_decisions.OTHER:1': ['Decidí.'] };

	for (const [error, said, handed] of [
		[refusal('El lote tiene una orden.', errors), 'El lote tiene una orden.', errors],
		[refusal('', undefined), 'Error al iniciar el servicio', undefined],
		[new Error('Network'), 'Error al iniciar el servicio', undefined]
	] as const) {
		h.post.mockRejectedValueOnce(error);
		expect(await next()).toEqual([['error', said]]);
		expect(h.takeErrors.mock.lastCall![0] ?? {}).toEqual(handed ?? {});
	}

	expect(h.close).not.toHaveBeenCalled();
});

it('moves the planned end with the start, until the user writes an end of their own', async () => {
	starting({ preset: { maleIds: [20], startDate: '2026-12-20' } });
	await next();
	await next();

	const period = () => [part('Parameters')!.plannedStartDate, part('Parameters')!.plannedEndDate];

	does('Parameters', 'setPlannedStartDate', '2026-12-01');
	expect(period()).toEqual(['2026-12-01', '2027-03-01']);
	does('Parameters', 'setPlannedEndDate', '2027-02-10');
	does('Parameters', 'setPlannedStartDate', '2026-12-05');
	expect(period()).toEqual(['2026-12-05', '2027-02-10']);
});

it('proposes the day of the field, not the UTC one, at night', async () => {
	vi.setSystemTime(new Date('2026-12-21T01:30:00Z'));
	starting();
	await next();
	does('Sires', 'setSelectedMaleIds', [20]);
	await next();
	expect([part('Parameters')!.plannedStartDate, part('Parameters')!.plannedEndDate]).toEqual([
		'2026-12-20',
		'2027-03-20'
	]);
	releasing();
	expect([wizard().plannedStartDate, wizard().plannedEndDate]).toEqual(['2026-12-20', '2027-03-20']);
});

/* «Soltar toros», from the paddock */

const releasing = () => {
	unmount();
	component = () =>
		entered((ReleaseBullsDialog as (p: object) => unknown)({ paddock: { id: 5, name: 'P5' }, onClose: h.close }));
	draw();
};
const wizard = () => part('Batches')!.wizard as unknown as ReleaseBullsWizard;
const release = async () => {
	does('Bar', 'onPrimary');
	await settle();

	return notices();
};

it('shows each batch of the paddock with who enters the service and why the rest do not', () => {
	h.caravans.push(
		cow(30, { batch_id: 12, category_code: 'VAQUILLONA' }),
		cow(31, { batch_id: 13 }),
		cow(32, { batch_id: 14 }),
		cow(33, { batch_id: 15, sex: 'M' }),
		cow(34, { batch_id: 16 }),
		cow(35, { sex: 'M', category_name: 'Toro' }),
		cow(36, { is_reproductive_category: false, lineage: { is_nursing: true } })
	);
	h.batches = [
		batch(10),
		batch(11, { current_paddock: { id: 6 } }),
		batch(12, { canEnterService: () => false, entersServiceAsWhole: () => true, activity_code: 'invernada', activity_name: 'Invernada' }),
		batch(13, { hasUnclosedServiceOrder: () => true, unclosed_service_order: { code: 'SO-1' } }),
		batch(14, { hasUnclosedServiceOrder: () => true, active_service_order: { code: 'SO-2' } }),
		batch(15),
		batch(16, { is_active: false })
	];
	releasing();
	expect(
		wizard().groups.map((g) => [
			g.batchId,
			ids(g.empty),
			ids(g.pregnant),
			g.others.map((o) => [o.animal.id, o.reason.label]),
			ids(g.passable),
			g.blockedBy
		])
	).toEqual([
		[
			10,
			[1, 2, 4, 5],
			[3],
			[
				[6, 'Ternera sin madre registrada'],
				[22, 'Vaca'],
				[35, 'Toro'],
				[36, 'Ternera al pie']
			],
			[],
			null
		],
		[12, [30], [], [], [30], null],
		[13, [31], [], [], [], 'Tiene la orden SO-1 sin cerrar.'],
		[14, [32], [], [], [], 'Tiene la orden SO-2 sin cerrar.']
	]);
});

it('releases the bulls on every batch marked, as one order', async () => {
	releasing();
	// Two batches of Cría: both come marked, and the user can take them off.
	expect(wizard().selectedBatchIds).toEqual([10, 11]);
	wizard().toggleBatch(10, false);
	wizard().toggleBatch(11, false);
	draw();
	expect(await release()).toEqual([['warning', 'Marcá al menos un lote que entre al servicio.']]);
	wizard().toggleBatch(11, true);
	wizard().toggleBatch(10, true);
	draw();
	expect([wizard().anchorId, wizard().otherServedIds, wizard().servedNames, wizard().exposedCount]).toEqual([
		10,
		[11],
		'Lote 10, Lote 11',
		5
	]);
	expect(await release()).toEqual([['warning', 'Seleccioná al menos un toro.']]);
	does('Sires', 'setSelectedMaleIds', [20, 21]);
	expect([wizard().plannedStartDate, wizard().plannedEndDate, wizard().serviceType]).toEqual([
		'2026-12-20',
		'2027-03-20',
		'multi'
	]);
	wizard().setPlannedStartDate('');
	expect(await release()).toEqual([['warning', 'Indicá la fecha de inicio del servicio.']]);
	wizard().setPlannedStartDate('2026-12-10');
	expect(wizard().plannedEndDate).toBe('2027-03-10');
	expect(await release()).toEqual([['success', 'Toros soltados en P5']]);
	expect(sent()).toEqual([
		[
			'/batches/10/start-service',
			{
				male_caravan_ids: [20, 21],
				is_controlled_service: false,
				planned_start_date: '2026-12-10',
				planned_end_date: '2027-03-10',
				service_type: 'multi',
				observations: '',
				served_batch_ids: [11],
				paddock_id: 5,
				place_decisions: [],
				accept_not_rested: false
			}
		]
	]);
	expect(h.close).toHaveBeenCalledTimes(1);
});

it('says there is nobody to serve in the paddock, and why a release was refused', async () => {
	h.batches = [batch(10, { canEnterService: () => false, activity_name: null })];
	releasing();
	expect(wizard().groups[0].blockedBy).toBe('Es de otra actividad: sólo entran lotes de Cría o de Recría.');
	expect(await release()).toEqual([['warning', 'Ningún lote del potrero puede entrar a un servicio.']]);

	h.batches = [batch(10)];
	releasing();
	wizard().toggleBatch(10, true);
	does('Sires', 'setSelectedMaleIds', [20]);

	const errors = { 'place_decisions.X': ['Decidí.'] };
	h.post.mockRejectedValueOnce(refusal('No se puede.', errors));
	expect(await release()).toEqual([['error', 'No se puede.']]);
	expect(h.takeErrors).toHaveBeenLastCalledWith(errors);
	await release();
	expect(sent()[1][1]).toMatchObject({ service_type: 'single' });
	expect(sent()).toEqual([]);
});

/* «Pasar a Recría» */

it('passes the heifers to a batch of the paddock, or to a new one', async () => {
	h.batches = [
		batch(40, { activity_code: 'recria', batch_type_id: 1 }),
		batch(41, { activity_code: 'RECRIA', batch_type_id: 2 }),
		batch(42, { activity_code: 'RECRIA', batch_type_id: 1, current_paddock: { id: 6 } }),
		batch(43, { batch_type_id: 1 })
	];
	unmount();
	component = () =>
		(PassToGrowingDialog as (p: object) => unknown)({
			source: { id: 12, name: 'Invernada' },
			paddockId: 5,
			heifers: [cow(30), cow(31)],
			onClose: h.close,
			onDone: h.done
		});
	draw();

	const form = () => part('Target')!.form as unknown as PassToGrowing;
	const pass = async () => {
		const button = draw().find(
			(n) => 'onClick' in n.props && /^Pasar \d+ a Recría$/.test(textOf(n.props.children))
		)!;
		(button.props.onClick as () => void)();
		await settle();

		return [form().errors, notices()];
	};

	form().setLeftOut(new Set([30, 31]));
	form().setDate('');
	expect(await pass()).toEqual([
		{
			caravan_ids: 'Elegí qué vaquillonas pasan.',
			heifer_destination: 'Elegí qué destino tienen ahora las vaquillonas.',
			target: 'Elegí a qué lote pasan.',
			date: 'Indicá la fecha en que pasan.'
		},
		[['warning', 'Elegí qué vaquillonas pasan.']]
	]);
	form().setLeftOut(new Set([31]));
	form().setDate('2026-12-19');
	form().setDestination('UNDECIDED');
	form().setTarget('EXISTING');
	expect(ids(form().options)).toEqual([40]);
	form().setTargetBatchId(41);
	expect(await pass()).toEqual([
		{ target_batch_id: 'Elegí el lote de Recría.' },
		[['warning', 'Elegí el lote de Recría.']]
	]);
	form().setDestination('REPLACEMENT');
	expect(ids(form().options)).toEqual([41]);
	h.post.mockRejectedValueOnce(refusal('Revisá.', { target_batch_id: ['No recibe.', 'Otra.'] }));
	expect(await pass()).toEqual([{ target_batch_id: 'No recibe.' }, [['error', 'Revisá.']]]);
	h.post.mockRejectedValueOnce(new Error('Network'));
	expect(await pass()).toEqual([{}, [['error', 'No se pudieron pasar las vaquillonas.']]]);
	expect(sent()[0]).toEqual([
		'/batches/12/pass-to-growing',
		{
			caravan_ids: [30],
			date: '2026-12-19',
			target_batch_id: 41,
			new_batch: null,
			heifer_destination: 'REPLACEMENT'
		}
	]);
	form().setTarget('NEW');
	expect((await pass())[0]).toEqual({
		'new_batch.name': 'Poné el nombre del lote nuevo.',
		'new_batch.is_confined': 'Elegí si está en corral o a campo.'
	});
	form().setName(' Recría 2 ');
	form().setIsConfined(false);
	h.post.mockResolvedValue({ data: { batch_id: 50, message: 'Pasó 1 vaquillona.' } });
	expect(await pass()).toEqual([{}, [['success', 'Pasó 1 vaquillona.']]]);
	expect(sent()[0][1]).toMatchObject({ target_batch_id: null, new_batch: { name: 'Recría 2', is_confined: false } });
	expect(h.done).toHaveBeenCalledWith({ batch_id: 50, message: 'Pasó 1 vaquillona.' });
	expect(invalidated()).toEqual(['batches', 'caravans', 'paddocks', 'transfer-orders']);
});
