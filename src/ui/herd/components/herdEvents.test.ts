/* Characterization of the events of the herd: what each window asks, sends and does with a refusal. */
import { beforeEach, expect, it, vi } from 'vitest';
import type { CaravanSummary } from '@/core/caravans/domain/entities/CaravanSummary';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	toast: vi.fn(),
	invalidate: vi.fn(),
	close: vi.fn(),
	done: vi.fn(),
	/** What each query answers, by its key. */
	data: {} as Record<string, unknown>
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => ({
	...(await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate),
	useQuery: ({ queryKey, enabled = true }: { queryKey: string[]; enabled?: boolean }) => ({
		data: enabled ? h.data[queryKey[0]] : undefined,
		isLoading: false
	})
}));
vi.mock('sonner', () => ({ toast: { success: h.toast, error: vi.fn() } }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/features/birth-orders/hooks/useBirthOrders', () => ({ BIRTH_ORDERS_KEY: 'birth-orders' }));
vi.mock('@/features/batches/hooks/useOwnActiveBatches', () => ({
	useOwnActiveBatches: () => ({ batches: h.data.batches })
}));
vi.mock('@/ui/paddocks/components/shared/BatchEmptyingNotice', () => ({ default: 'Emptying' }));
vi.mock('./death/RegisterDeathAnimalsList', () => ({ default: 'DyingAnimals' }));
vi.mock('./death/RegisterDeathFields', () => ({ default: 'DeathFields' }));
vi.mock('./castration/CastrationFields', () => ({ CastrationFields: 'CastrationFields' }));
vi.mock('./castration/CastrationAnimalsTable', () => ({ CastrationAnimalsTable: 'CastrationTable' }));
vi.mock('./dehorning/DehorningFields', () => ({ DehorningFields: 'DehorningFields' }));
vi.mock('./dehorning/DehorningAnimalsTable', () => ({ DehorningAnimalsTable: 'DehorningTable' }));
vi.mock('./category-change/ChangeCategoryFields', () => ({ ChangeCategoryFields: 'CategoryFields' }));
vi.mock('./category-change/ChangeCategoryAnimalsGrid', () => ({ ChangeCategoryAnimalsGrid: 'CategoryAnimals' }));
vi.mock('./category-change/ChangeCategoryBatchField', () => ({ ChangeCategoryBatchField: 'BatchField' }));
vi.mock('./tag-calves/TagCalvesContextCard', () => ({ default: 'TagContext' }));
vi.mock('./tag-calves/TagCalvesTable', () => ({ default: 'TagTable' }));
vi.mock('./shared/abortion/AbortionMonthsField', () => ({ default: 'Months' }));

import { nodesOf, render, settle, textOf, unmount } from '@/utils/testing/hookHarness';
import CastrationDialog from './castration/CastrationDialog';
import VoidCastrationDialog from './castration/VoidCastrationDialog';
import ChangeCategoryDialog from './category-change/ChangeCategoryDialog';
import RegisterDeathDialog from './death/RegisterDeathDialog';
import DehorningDialog from './dehorning/DehorningDialog';
import VoidDehorningDialog from './dehorning/VoidDehorningDialog';
import RegisterAbortionDialog from './shared/abortion/RegisterAbortionDialog';
import TagCalvesDialog from './tag-calves/TagCalvesDialog';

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
const says = (severity = 'error') =>
	draw()
		.filter((n) => n.props.severity === severity)
		.map((n) => textOf(n.props.children));
const field = (label: string) => draw().find((n) => n.props.label === label)!.props;
const type = (label: string, value: string) =>
	(field(label).onChange as (e: object) => void)({ target: { value, checked: value === 'x' } });
const press = async (text: string) => {
	const button = draw().find((n) => 'onClick' in n.props && textOf(n.props.children) === text)!;
	(button.props.onClick as () => void)();
	await settle();
};
const open = (dialog: unknown, props: object) => {
	unmount();
	component = () => (dialog as (p: object) => unknown)({ open: true, onClose: h.close, onDone: h.done, ...props });
	draw();
};
const refusal = (errors?: object, message?: string) => ({ response: { data: { errors, message } } });
const invalidated = () => h.invalidate.mock.calls.map(([filter]) => (filter as { queryKey: string[] }).queryKey[0]);
const caravan = (id: number, over: object = {}) =>
	({ id, identification: `A-${id}`, label: `A-${id}`, sex: 'M', batch_id: 10, ...over }) as CaravanSummary;

beforeEach(() => {
	vi.resetAllMocks();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	h.data = {
		'death-causes': [{ id: 3, name: 'Timpanismo' }],
		'death-batches': [{ id: 91, name: 'Muertes' }],
		batches: []
	};
	h.post.mockResolvedValue({ data: {} });
});

/* Death */

const dying = [
	{ id: 1, label: 'A-1' },
	{ id: 2, label: 'A-2' }
];

it('asks for the date, the cause and, with several, the death batch before sending a death', async () => {
	h.data['death-batches'] = [{ id: 91 }, { id: 92 }];
	open(RegisterDeathDialog, { animals: dying });
	does('DeathFields', 'onChange', { deathDate: '' });
	await press('Registrar muerte');
	expect(says()).toEqual(['Indicá la fecha de la muerte.']);
	does('DeathFields', 'onChange', { deathDate: '2026-12-21' });
	await press('Registrar muerte');
	expect(says()).toEqual(['La fecha de la muerte no puede ser futura.']);
	does('DeathFields', 'onChange', { deathDate: '2026-12-20' });
	await press('Registrar muerte');
	expect(says()).toEqual(['Elegí la causa de la muerte.']);
	does('DeathFields', 'onChange', { causeId: 3 });
	await press('Registrar muerte');
	expect(says()).toEqual(['Elegí a qué Lote de Muertes va.']);
	expect(h.post).not.toHaveBeenCalled();
	does('DeathFields', 'onChange', { deathBatchId: 92, observations: ' campo ' });
	await press('Registrar muerte');
	expect(h.post).toHaveBeenCalledWith('/caravans/deaths', {
		caravan_ids: [1, 2],
		death_date: '2026-12-20',
		death_cause_id: 3,
		observations: 'campo',
		death_batch_id: 92
	});
	expect(h.toast).toHaveBeenCalledWith('2 muertes registradas.');
	expect(invalidated()).toEqual([
		'caravans',
		'batches',
		'batch',
		'untagged-calves',
		'births-history',
		'death-batches',
		'service-orders',
		'activities',
		'caravan-movements',
		'birth-orders'
	]);
	expect([h.done.mock.calls.length, h.close.mock.calls.length]).toEqual([1, 1]);
});

it('marks each animal whose death is refused, and says the rest above', async () => {
	open(RegisterDeathDialog, { animals: dying });
	does('DeathFields', 'onChange', { causeId: 3 });

	const refusedWith = async (error: object) => {
		h.post.mockRejectedValueOnce(error);
		await press('Registrar muerte');

		return [part('DyingAnimals')!.errors, says()];
	};

	expect(
		await refusedWith(
			refusal({ 'caravan_ids.1': ['Ya está muerta.'], death_date: ['Fecha mala.'], 'caravan_ids.9': ['X.'] }, 'M')
		)
	).toEqual([{ 2: ['Ya está muerta.'] }, ['Fecha mala. X.']]);
	expect(await refusedWith(refusal({ 'caravan_ids.0': ['Vendida.'] }, 'Hay animales con errores.'))).toEqual([
		{ 1: ['Vendida.'] },
		['Hay animales con errores.']
	]);
	expect(await refusedWith(refusal(undefined, ''))).toEqual([{}, ['']]);
	expect(await refusedWith(new Error('Network'))).toEqual([{}, ['No se pudo registrar la muerte.']]);
	expect(h.close).not.toHaveBeenCalled();
});

/* Castration */

const candidate = (id: number, over: object = {}) => ({
	id,
	identification: `A-${id}`,
	visual_tag: null,
	category_code: 'TERNERO',
	category_name: 'Ternero',
	age_months: 6,
	preselected: true,
	blocked_by: null,
	target_category_options: [],
	default_target_category_id: null,
	...over
});
const steers = [
	{ id: 7, code: 'NOVILLITO', name: 'Novillito' },
	{ id: 8, code: 'NOVILLO', name: 'Novillo' }
];
const castrating = () => {
	h.data['castration-candidates'] = {
		candidates: [
			candidate(1),
			candidate(2, { target_category_options: steers }),
			candidate(3, { blocked_by: 'En servicio' }),
			candidate(4, { preselected: false })
		]
	};
	open(CastrationDialog, { batch: { id: 10, name: 'Terneros' } });
};

it('castrates the marked males, each torito with the category it takes', async () => {
	castrating();
	does('CastrationFields', 'onCastratedOnChange', '');
	await press('Castrar 2');
	expect(says()).toEqual(['La fecha de castración es obligatoria.']);
	does('CastrationFields', 'onCastratedOnChange', '2026-12-19');
	await press('Castrar 2');
	expect([says(), part('CastrationTable')!.errors]).toEqual([
		['Hay toritos sin categoría de destino seleccionada.'],
		{ 2: ['Elegí la categoría de destino'] }
	]);
	does('CastrationTable', 'onToggleAll', false);
	await press('Castrar 0');
	expect(says()).toEqual(['Seleccioná al menos un animal para castrar.']);
	expect(h.post).not.toHaveBeenCalled();
	does('CastrationTable', 'onToggleRow', 1);
	does('CastrationTable', 'onChangeTargetCategory', 2, 8);
	does('CastrationFields', 'onNotesChange', '  ');
	does('CastrationFields', 'onMethodChange', 'SURGICAL');
	await press('Castrar 2');
	expect(h.post).toHaveBeenCalledWith('/caravans/castrations', {
		castrated_on: '2026-12-19',
		method: 'SURGICAL',
		notes: null,
		items: [
			{ caravan_id: 1, target_category_id: undefined, target_category_code: undefined },
			{ caravan_id: 2, target_category_id: 8, target_category_code: 'NOVILLO' }
		]
	});
	expect([h.toast.mock.calls, h.close.mock.calls.length]).toEqual([[['2 castraciones registradas.']], 1]);
});

it('marks each male whose castration is refused, and says the rest above', async () => {
	castrating();
	does('CastrationTable', 'onChangeTargetCategory', 2, 7);

	const refusedWith = async (error: object) => {
		h.post.mockRejectedValueOnce(error);
		await press('Castrar 2');

		return [part('CastrationTable')!.errors, says()];
	};

	expect(
		await refusedWith(
			refusal({
				'items.1.target_category_code': ['No va.'],
				'items.1.caravan_id': ['Castrado.'],
				castrated_on: ['Fecha.'],
				'items.0': ['Suelto.']
			})
		)
	).toEqual([{ 2: ['No va.', 'Castrado.'] }, ['Fecha. Suelto.']]);
	expect(await refusedWith(refusal({ 'items.0.caravan_id': ['No existe.'] }, 'Revisá.'))).toEqual([
		{ 1: ['No existe.'] },
		['Revisá.']
	]);
	expect(await refusedWith(new Error('Network'))).toEqual([{}, ['Error al registrar castración.']]);
});

it('only lets a male that is not castrated be castrated from a selection', () => {
	h.data['castration-candidates'] = { candidates: [candidate(4, { blocked_by: 'En servicio', age_months: 20 })] };
	open(CastrationDialog, {
		batch: { id: 10, name: 'T' },
		selectedCaravans: [
			caravan(1),
			caravan(2, { sex: 'H' }),
			caravan(3, { castration_status: 'CASTRATED' }),
			caravan(4, { category: 'TORITO', category_name: 'Torito' })
		]
	});
	expect(
		(part('CastrationTable')!.rows as unknown as { blockedReason: string; checked: boolean }[]).map((r) => [
			r.blockedReason,
			r.checked
		])
	).toEqual([
		[null, true],
		['Sólo se castran machos', false],
		['Ya está castrado', false],
		['En servicio', false]
	]);
});

it('voids a castration with its reason, saying what the animal goes back to', async () => {
	const voiding = (over: object, category: string | null = null) =>
		open(VoidCastrationDialog, {
			caravan: {
				id: 1,
				identification: 'A-1',
				label: 'A-1',
				castration: { id: 50, ...over },
				category_code: category
			}
		});

	voiding({ from_category_name: 'Torito' });
	expect(says('warning')[0]).toContain('volverá a la categoría Torito');
	voiding({ from_category_name: 'Ternero' }, 'novillito');
	expect(says('warning')).toHaveLength(1);
	voiding({ from_category_name: 'Ternero' });
	expect([says('warning').length, says('info').length]).toEqual([0, 1]);

	for (const [error, said] of [
		[refusal(undefined, 'Ya anulada.'), 'Ya anulada.'],
		[refusal(undefined, ''), ''],
		[new Error('Network'), 'No se pudo anular la castración.']
	] as const) {
		h.post.mockRejectedValueOnce(error);
		await press('Anular castración');
		// An empty message draws no alert.
		expect(says()).toEqual(said ? [said] : []);
	}

	type('Motivo de la anulación (opcional)', ' error ');
	await press('Anular castración');
	expect(h.post).toHaveBeenLastCalledWith('/caravans/castrations/50/void', { reason: 'error' });
	expect([h.toast.mock.calls, h.close.mock.calls.length]).toEqual([[['Castración anulada con éxito.']], 1]);
});

/* Dehorning */

it('dehorns the marked males and marks the refused ones', async () => {
	h.data['dehorning-candidates'] = { candidates: [candidate(1), candidate(2), candidate(3, { preselected: false })] };
	open(DehorningDialog, { batch: { id: 10, name: 'T' } });

	const refusedWith = async (error: object) => {
		h.post.mockRejectedValueOnce(error);
		await press('Confirmar descorne');

		return [part('DehorningTable')!.rowErrors, says()];
	};

	expect(
		await refusedWith(
			refusal({
				'items.1.caravan_id': ['Descornado.'],
				'items.0': ['Suelto.'],
				dehorned_on: ['Fecha.'],
				'items.9.x': ['?'],
				notes: []
			})
		)
	).toEqual([{ 1: ['Suelto.'], 2: ['Descornado.'] }, ['Fecha. ?']]);
	expect(await refusedWith(refusal({ 'items.0.caravan_id': ['No.'] }, 'Revisá.'))).toEqual([{ 1: ['No.'] }, []]);
	expect(await refusedWith(refusal(undefined, 'Cerrado.'))).toEqual([{}, ['Cerrado.']]);
	expect(await refusedWith(refusal(undefined, ''))).toEqual([
		{},
		['No se pudo registrar el descorne. Verificá los datos.']
	]);
	expect(await refusedWith(new Error('Network'))).toEqual([
		{},
		['No se pudo registrar el descorne. Verificá los datos.']
	]);

	does('DehorningTable', 'onToggle', 2);
	does('DehorningTable', 'onToggle', 3);
	does('DehorningFields', 'onNotesChange', ' nota ');
	await press('Confirmar descorne');
	expect(h.post).toHaveBeenLastCalledWith('/caravans/dehornings', {
		dehorned_on: '2026-12-20',
		method: null,
		notes: 'nota',
		items: [{ caravan_id: 1 }, { caravan_id: 3 }]
	});
	expect([h.toast.mock.calls, h.done.mock.calls.length, h.close.mock.calls.length]).toEqual([
		[['2 animales descornados.']],
		1,
		1
	]);
});

it('only lets a male with horns be dehorned from a selection', () => {
	h.data['dehorning-candidates'] = {
		candidates: [candidate(4, { castration_status: 'INTACT', preselected: false })]
	};
	open(DehorningDialog, {
		selectedCaravans: [
			caravan(1, { castration_status: 'CASTRATED' }),
			caravan(2, { sex: 'H' }),
			caravan(3, { dehorning_status: 'DEHORNED' }),
			caravan(4, { identification: null })
		]
	});

	const rows = part('DehorningTable')!.rows as unknown as Record<string, unknown>[];
	expect(rows.map((r) => [r.label, r.disabledReason, r.preselected, r.castrationLabel])).toEqual([
		['A-1', null, true, 'Castrado'],
		['A-2', 'Sólo se descornan machos', false, null],
		['A-3', 'Ya está descornado', false, null],
		['A-4', null, false, 'Entero']
	]);
	expect([...(part('DehorningTable')!.selectedIds as unknown as Set<number>)]).toEqual([1]);
});

it('voids a dehorning with its reason', async () => {
	open(VoidDehorningDialog, {
		caravan: { id: 1, identification: 'A-1', dehorning: { id: 60, dehorned_on: '2026-12-01' } }
	});

	for (const [error, said] of [
		[refusal(undefined, 'Ya anulado.'), 'Ya anulado.'],
		[refusal(undefined, ''), 'No se pudo anular el descorne.'],
		[new Error('Network'), 'No se pudo anular el descorne.']
	] as const) {
		h.post.mockRejectedValueOnce(error);
		await press('Anular descorne');
		expect(says()).toEqual([said]);
	}

	await press('Anular descorne');
	expect(h.post).toHaveBeenLastCalledWith('/caravans/dehornings/60/void', { reason: null });
	expect([h.toast.mock.calls, h.close.mock.calls.length]).toEqual([[['Descorne anulado.']], 1]);
});

/* Category */

const heifer = { id: 4, name: 'Vaquillona', sex: 'H', subcategories: [{ id: 41, name: 'Vaquillona de Reposición' }] };
const cow = { id: 5, name: 'Vaca', sex: 'H', subcategories: [] };
const animal = (id: number, over: object = {}) => ({
	id,
	label: `A-${id}`,
	sex: 'H',
	categoryName: 'Vaquillona',
	subcategoryName: null,
	batchId: 10,
	...over
});
const changed = (over: object = {}) => ({
	caravan_id: 1,
	changed: true,
	moved: false,
	fits_batch: true,
	batch_name: null,
	...over
});
const choosingFor = (animals: object[]) => {
	h.data['animal-categories'] = [heifer, cow, { id: 6, name: 'Toro', sex: 'M' }];
	open(ChangeCategoryDialog, { animals });
};

it('changes the category of a selection, and names the ones that cannot take it', async () => {
	choosingFor([animal(1), animal(2)]);
	expect((part('CategoryFields')!.options as unknown as { label: string }[]).map((o) => o.label)).toEqual([
		'Vaquillona',
		'Vaquillona / Reposición',
		'Vaca'
	]);
	await press('Cambiar categoría');
	expect(part('CategoryFields')!.targetError).toBe('Elegí la nueva categoría.');
	does('CategoryFields', 'onTargetChange', '4:41');
	does('CategoryFields', 'onOccurredOnChange', '');
	await press('Cambiar categoría');
	expect(says()).toEqual(['La fecha es obligatoria.']);
	does('CategoryFields', 'onOccurredOnChange', '2026-12-18');

	const refusedWith = async (error: object) => {
		h.post.mockRejectedValueOnce(error);
		await press('Cambiar categoría');

		return [part('CategoryAnimals')!.errors, says()];
	};

	expect(await refusedWith(refusal({ 'caravan_ids.1': ['Es vaca.'] }, 'Revisá.'))).toEqual([
		{ 2: ['Es vaca.'] },
		['1 animal no puede pasar a Vaquillona / Reposición. Quitalos de la selección o elegí otra categoría.']
	]);
	expect(await refusedWith(refusal({ 'caravan_ids.0': ['A.'], 'caravan_ids.1': ['B.'] }))).toEqual([
		{ 1: ['A.'], 2: ['B.'] },
		['2 animales no pueden pasar a Vaquillona / Reposición. Quitalos de la selección o elegí otra categoría.']
	]);
	expect(await refusedWith(refusal({ 'caravan_ids.0': ['A.'], occurred_on: ['Fecha.'] }))).toEqual([
		{ 1: ['A.'] },
		['Fecha.']
	]);
	expect(await refusedWith(refusal(undefined, 'Cerrado.'))).toEqual([{}, ['Cerrado.']]);
	expect(await refusedWith(new Error('Network'))).toEqual([{}, ['No se pudo cambiar la categoría.']]);

	h.post.mockResolvedValue({
		data: { data: [changed({ moved: true, batch_name: 'Repo' }), changed({ changed: false, fits_batch: false })] }
	});
	does('CategoryAnimals', 'onRemove', 2);
	await press('Cambiar categoría');
	expect(h.post).toHaveBeenLastCalledWith('/caravans/category-changes', {
		caravan_ids: [1],
		category_id: 4,
		subcategory_id: 41,
		cause: 'MANAGEMENT_DECISION',
		occurred_on: '2026-12-18',
		notes: null,
		target_batch_id: null
	});
	expect(h.toast).toHaveBeenCalledWith('Categoría cambiada.', {
		description:
			'1 ya tenía esa categoría. Pasó a «Repo». Quedó 1 animal fuera del tipo de su lote: figura en pendientes.'
	});
	expect([h.done.mock.calls.length, h.close.mock.calls.length]).toEqual([1, 1]);
});

it('offers one animal what the server allows it, and says its refusal as it comes', async () => {
	h.data['caravan-category-options'] = {
		subcategory_id: null,
		blocked_reason: null,
		options: [
			{
				category_id: 4,
				name: 'Vaquillona',
				subcategories: [{ id: 41, name: 'Vaquillona de Reposición' }],
				is_current: true,
				allowed_as: ['CORRECTION'],
				requires_correction: true,
				reason: 'Ya parió'
			},
			{
				category_id: 6,
				name: 'Toro',
				subcategories: [],
				is_current: false,
				allowed_as: [],
				requires_correction: false,
				reason: 'Es hembra'
			}
		]
	};
	choosingFor([animal(1)]);
	expect(part('CategoryFields')!.options).toMatchObject([
		{ key: '4:', isCurrent: true, requiresCorrection: true, refusedReason: null, reason: 'Ya parió' },
		{ key: '4:41', label: 'Vaquillona / Reposición', isCurrent: false },
		{ key: '6:', refusedReason: 'Es hembra' }
	]);
	does('CategoryFields', 'onTargetChange', '4:41');
	expect(part('CategoryFields')!.cause).toBe('CORRECTION');
	h.post.mockRejectedValueOnce(refusal({ 'caravan_ids.0': ['No puede.'] }, 'No puede.'));
	await press('Cambiar categoría');
	expect(says()).toEqual(['No puede.']);
});

it('asks where the animals go when their batch does not receive the new category', async () => {
	h.data['batch-types'] = [
		{ id: 1, name: 'Vaquillonas', accepted_categories: [{ category_id: 4, subcategory_id: null }] },
		{ id: 2, name: 'Vacas', accepted_categories: [{ category_id: 5, subcategory_id: null }] },
		{ id: 3, name: 'Operativo', accepted_categories: [] }
	];
	h.data.batches = [
		{ id: 10, name: 'V1', batch_type_id: 1 },
		{ id: 20, name: 'Vacas 1', batch_type_id: 2 },
		{ id: 30, name: 'General', batch_type_id: 3 }
	];
	choosingFor([animal(1), animal(2, { batchId: 20 }), animal(3, { batchId: null })]);

	const field = () => part('BatchField')!.state as unknown as Record<string, never>;

	does('CategoryFields', 'onTargetChange', '4:');
	expect((field().misfits as unknown as { id: number }[]).map((a) => a.id)).toEqual([2]);
	does('CategoryFields', 'onTargetChange', '5:');
	expect([
		field().needed,
		(field().misfits as unknown as { id: number }[]).map((a) => a.id),
		(field().candidates as unknown as { id: number }[]).map((b) => b.id),
		field().currentTypeName
	]).toEqual([true, [1], [20], 'Vaquillonas']);
	await press('Cambiar categoría');
	expect([field().error, h.post.mock.calls.length]).toEqual(['Elegí a qué lote pasan, o dejalos en su lote.', 0]);
	(field().choose as unknown as (v: unknown) => void)(20);
	h.post.mockResolvedValue({ data: { data: [changed(), changed(), changed()] } });
	await press('Cambiar categoría');
	expect(h.post.mock.calls[0][1]).toMatchObject({ target_batch_id: 20 });
	(field().choose as unknown as (v: unknown) => void)('stay');
	await press('Cambiar categoría');
	expect(h.post.mock.calls[1][1]).toMatchObject({ target_batch_id: null });
	expect(h.toast).toHaveBeenLastCalledWith('3 animales cambiaron de categoría.', undefined);
});

/* Tags */

it('puts the tags typed on the calves and marks the refused ones', async () => {
	h.data['untagged-calves'] = [{ id: 1, label: 'Cría de 1' }, { id: 2, label: 'Cría de 2' }, { id: 3 }];
	open(TagCalvesDialog, { batch: { id: 10, name: 'T' } });
	does('TagTable', 'onChange', 1, '  ');
	await press('Caravanear');
	expect([says(), h.post.mock.calls.length]).toEqual([['Escribí la caravana de al menos una cría.'], 0]);
	does('TagTable', 'onChange', 2, ' B2 ');
	does('TagTable', 'onChange', 3, 'B3');

	const refusedWith = async (error: object) => {
		h.post.mockRejectedValueOnce(error);
		await press('Caravanear');

		return [part('TagTable')!.errors, says()];
	};

	expect(
		await refusedWith(
			refusal({ 'items.1.identification': ['Repetida.'], tagged_at: ['Fecha.'], 'items.0': ['Suelto.'] })
		)
	).toEqual([{ 3: ['Repetida.'] }, ['Fecha. Suelto.']]);
	expect(await refusedWith(refusal({ 'items.0.caravan_id': ['No existe.'] }, 'Revisá.'))).toEqual([
		{ 2: ['No existe.'] },
		['Revisá.']
	]);
	expect(await refusedWith(new Error('Network'))).toEqual([{}, ['No se pudo caravanear.']]);
	await press('Caravanear');
	expect(h.post).toHaveBeenLastCalledWith('/caravans/tag', {
		tagged_at: '2026-12-20',
		items: [
			{ caravan_id: 2, identification: 'B2' },
			{ caravan_id: 3, identification: 'B3' }
		]
	});
	expect([h.toast.mock.calls, h.close.mock.calls.length]).toEqual([[['2 crías caravaneadas.']], 1]);
});

/* Abortion */

it('registers an abortion, asking the months only when nothing tells them', async () => {
	h.data['caravan-detail'] = { active_gestation: { estimated_due_date: '2027-03-01' } };
	open(RegisterAbortionDialog, { caravan: caravan(1, { sex: 'H', category: 'VACA', category_name: 'Vaca' }) });
	expect(part('Months')).toBeUndefined();
	type('Fecha del aborto', '');
	await press('Confirmar aborto');
	expect([says(), h.post.mock.calls.length]).toEqual([['La fecha de aborto es obligatoria.'], 0]);
	type('Fecha del aborto', '2026-12-10');

	for (const [error, said] of [
		[refusal({ aborted_on: ['Fecha mala.'] }, 'No está preñada.'), ['No está preñada.']],
		[refusal(undefined, ''), []],
		[new Error('Network'), ['No se pudo registrar el aborto.']]
	] as const) {
		h.post.mockRejectedValueOnce(error);
		await press('Confirmar aborto');
		expect(says()).toEqual(said);
	}

	await press('Confirmar aborto');
	expect(h.post).toHaveBeenLastCalledWith('/caravans/1/abortion', {
		aborted_on: '2026-12-10',
		notes: null,
		becomes_cow: false,
		gestation_months: null
	});
	expect([h.toast.mock.calls, h.close.mock.calls.length]).toEqual([[['Aborto registrado.']], 1]);

	h.data['caravan-detail'] = { active_gestation: null };
	open(RegisterAbortionDialog, { caravan: caravan(2, { sex: 'H', category_name: 'Vaquillona de primera' }) });
	does('Months', 'onChange', '5');
	const pasaAVaca = draw().find((n) => 'checked' in n.props || 'control' in n.props)!.props;
	((pasaAVaca.control as { props: Props }).props.onChange as unknown as (e: object) => void)({
		target: { checked: true }
	});
	h.post.mockResolvedValue({
		data: {
			data: {
				physiological_state: {
					code: 'calf_lost_lactating',
					label: 'Recién parida sin cría',
					milk_until: '2027-01-09'
				}
			}
		}
	});
	await press('Confirmar aborto');
	expect(h.post).toHaveBeenLastCalledWith('/caravans/2/abortion', {
		aborted_on: '2026-12-20',
		notes: null,
		becomes_cow: true,
		gestation_months: 5
	});
	expect(h.toast).toHaveBeenLastCalledWith(
		'Aborto registrado. La vaquillona pasó a Vaca de Rodeo General. Queda «Recién parida sin cría» hasta el 09/01/2027: posible nodriza.'
	);
});
