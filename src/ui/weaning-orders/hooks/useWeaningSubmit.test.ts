/* Characterization of sending a weaning: what is sent, what is said and where it goes. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	put: vi.fn(),
	navigate: vi.fn(),
	snackbar: vi.fn(),
	success: vi.fn(),
	error: vi.fn(),
	warning: vi.fn(),
	invalidate: vi.fn(),
	afterMove: vi.fn()
}));

vi.mock('react', async (original) => ({
	...(await original<object>()),
	...(await import('@/utils/testing/hookHarness')).reactHooks
}));
vi.mock('@tanstack/react-query', async () =>
	(await import('@/utils/testing/hookHarness')).queryHooks((filter) => h.invalidate(filter))
);
vi.mock('react-router', () => ({ useNavigate: () => h.navigate }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: h.snackbar }) }));
vi.mock('sonner', () => ({ toast: { success: h.success, error: h.error, warning: h.warning } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post, put: h.put } }));

import type { WeaningOrder } from '@/features/weaning-orders/types';
import { render, settle, unmount } from '@/utils/testing/hookHarness';
import {
	startFromDraft,
	startFromOrder,
	useWeaningOrderForm,
	type WeaningFormMode,
	type WeaningOrderStart
} from './useWeaningOrderForm';
import { useWeaningSubmit } from './useWeaningSubmit';

const header = {
	weaningDate: '2026-12-20',
	weaningType: 'EARLY' as const,
	employeeId: 7,
	completedByEmployeeId: 8,
	responsable: ' Juan ',
	observations: ' con yerra '
};
const existing = (key: string, batchId: number) => ({
	key,
	kind: 'existing' as const,
	batchId,
	name: '',
	isConfined: null
});
const created = { key: 'n', kind: 'new' as const, batchId: null, name: ' Destete 1 ', isConfined: true };
const calf = (extra = {}) => ({
	destinationKey: null,
	category: null,
	weight: '',
	notWeighed: false,
	observations: '',
	...extra
});
const single = (extra: Partial<WeaningOrderStart> = {}): WeaningOrderStart => ({
	calfIds: [1, 2],
	destinationMode: 'single',
	destinations: [existing('a', 30)],
	header,
	categoryMode: 'KEEP',
	...extra
});

/** What the API returned for an order of three calves, two of them to batch 30 and one undecided. */
const animal = (id: number, destinationKey: string | null, targetCategoryId: number | null = null) => ({
	caravan_id: id,
	destination_key: destinationKey,
	target_category_id: targetCategoryId,
	target_subcategory_id: null
});
const apiOrder = {
	id: 9,
	code: 'DS-9',
	status: 'ISSUED',
	destination_mode: 'per_animal',
	category_mode: 'DECLARED',
	weaning_date: '2026-12-10',
	weaning_type: 'TRADITIONAL',
	assignee: { id: 7, name: 'Ana' },
	responsable: null,
	observations: 'nota',
	destinations: [
		{
			key: 'recria',
			label: 'Recría',
			target_batch_id: 30,
			resolved_batch_id: null,
			new_batch_name: null,
			is_confined: null
		},
		{
			key: 'nuevo',
			label: 'Nuevo',
			target_batch_id: null,
			resolved_batch_id: null,
			new_batch_name: 'Nuevo',
			is_confined: false
		},
		{
			key: 'ya',
			label: 'Ya creado',
			target_batch_id: null,
			resolved_batch_id: 44,
			new_batch_name: 'Ya creado',
			is_confined: true
		}
	],
	animals: [animal(1, 'recria', 2), animal(2, 'recria'), animal(3, null)]
} as unknown as WeaningOrder;

const open = (mode: WeaningFormMode, start: WeaningOrderStart) => {
	const draw = () =>
		render(() => {
			const form = useWeaningOrderForm(mode);

			return { form, submit: useWeaningSubmit(form, start.orderId ?? null, h.afterMove) };
		});

	draw().form.applyStart(start);

	return draw;
};
const refusal = (data: unknown) => ({ response: { status: 422, data } });
const saved = (extra = {}) => ({ data: { id: 5, code: 'DS-5', status: 'DRAFT', ...extra } });
const target = (key: string, batchId: number) => ({
	key,
	label: '',
	target_batch_id: batchId,
	new_batch_name: null,
	is_confined: null,
	stays_in_place: false
});
const line = (id: number, key: string | null = 'a') => ({
	caravan_id: id,
	destination_key: key,
	target_category_id: null,
	target_subcategory_id: null
});
const ORDER = {
	destination_mode: 'single',
	category_mode: 'KEEP',
	weaning_date: '2026-12-20',
	weaning_type: 'EARLY',
	employee_id: 7,
	responsable: null,
	observations: 'con yerra',
	destinations: [target('a', 30)],
	animals: [line(1), line(2)]
};
const LIVESTOCK = [
	'caravans',
	'batches',
	'batch',
	'activities',
	'batch-weight-history',
	'caravan-movements',
	'milestone-weighings'
];
const invalidated = () => h.invalidate.mock.calls.map(([filter]) => filter.queryKey[0]);

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	vi.useFakeTimers({ now: new Date('2026-12-26T12:00:00Z'), toFake: ['Date'] });
});
afterEach(() => vi.useRealTimers());

describe('Guardar o emitir la orden', () => {
	it('saves a new draft and opens it', async () => {
		h.post.mockResolvedValueOnce(saved());

		open('order', single())().submit.saveOrder(false);
		await settle();

		expect(h.post.mock.calls).toEqual([['/weaning-orders', { ...ORDER, issue: false }]]);
		expect(h.success.mock.calls).toEqual([['Borrador DS-5 guardado']]);
		expect(h.navigate.mock.calls).toEqual([['/weaning-orders?orderId=5']]);
		expect(invalidated()).toEqual(['weaning-orders', 'births-history', 'weaning-deviations']);
	});

	it('creates it issued, and names the orders of each activity', async () => {
		h.post.mockResolvedValueOnce(
			saved({
				status: 'ISSUED',
				destination_activity: { name: 'Recría' },
				related_orders: [{ id: 6, code: 'DS-6', destination_activity: { id: 1, name: 'Cría' } }]
			})
		);

		open('order', single({ header: { ...header, employeeId: null, weaningType: '' } }))().submit.saveOrder(true);
		await settle();

		expect(h.post.mock.calls).toEqual([
			['/weaning-orders', { ...ORDER, employee_id: null, responsable: 'Juan', weaning_type: null, issue: true }]
		]);
		expect(h.success.mock.calls).toEqual([
			['Órdenes DS-5 (Recría) y DS-6 (Cría) emitidas: una por actividad', { duration: 10000 }]
		]);
	});

	it('sends each calf with its batch and its new category', async () => {
		h.post.mockResolvedValueOnce(saved());

		open(
			'order',
			single({
				destinationMode: 'per_animal',
				destinations: [created, { ...existing('s', 0), kind: 'stay', batchId: null }],
				categoryMode: 'DECLARED',
				calves: { 1: calf({ destinationKey: 'n', category: { categoryId: 2, subcategoryId: 4 } }) }
			})
		)().submit.saveOrder(false);
		await settle();

		expect(h.post.mock.calls[0][1]).toMatchObject({
			destination_mode: 'per_animal',
			destinations: [
				{
					key: 'n',
					label: 'Destete 1',
					target_batch_id: null,
					new_batch_name: 'Destete 1',
					is_confined: true,
					stays_in_place: false
				},
				{
					key: 's',
					label: '',
					target_batch_id: null,
					new_batch_name: null,
					is_confined: null,
					stays_in_place: true
				}
			],
			animals: [{ ...line(1, 'n'), target_category_id: 2, target_subcategory_id: 4 }, line(2, null)]
		});
	});

	it('saves the changes of a draft before issuing it', async () => {
		h.put.mockResolvedValueOnce(saved({ id: 9 }));
		h.post.mockResolvedValueOnce({ data: { id: 9, code: 'DS-5' } });

		open('order', single({ orderId: 9 }))().submit.saveOrder(true);
		await settle();

		expect(h.put.mock.calls).toEqual([['/weaning-orders/9', { ...ORDER, issue: false }]]);
		expect(h.post.mock.calls.map(([url]) => url)).toEqual(['/weaning-orders/9/issue']);
		expect(h.success.mock.calls).toEqual([['Borrador DS-5 actualizado'], ['Orden DS-5 emitida']]);
		expect(h.navigate.mock.calls).toEqual([['/weaning-orders?orderId=9']]);
	});

	it('only saves the draft when it is not being issued', async () => {
		h.put.mockResolvedValueOnce(saved({ id: 9 }));

		open('order', single({ orderId: 9 }))().submit.saveOrder(false);
		await settle();

		expect(h.post).not.toHaveBeenCalled();
		expect(h.navigate.mock.calls).toEqual([['/weaning-orders?orderId=9']]);
	});

	it('says the draft was saved when only issuing it fails', async () => {
		h.put.mockResolvedValueOnce(saved({ id: 9 }));
		h.post.mockRejectedValueOnce(refusal({ message: 'Hay crías en otra orden.' }));

		const draw = open('order', single({ orderId: 9 }));
		draw().submit.saveOrder(true);
		await settle();

		expect(h.success.mock.calls).toEqual([['Borrador DS-5 actualizado']]);
		expect(h.error.mock.calls).toEqual([['Hay crías en otra orden.']]);
		expect(h.navigate).not.toHaveBeenCalled();
		expect(draw().submit).toMatchObject({ errorText: 'Hay crías en otra orden.', isPending: false });
	});

	it.each([
		['post', single(), 'No se pudo crear la orden de destete'],
		['put', single({ orderId: 9 }), 'No se pudo guardar el borrador']
	] as const)('says what failed when the server does not answer (%s)', async (verb, start, message) => {
		h[verb].mockRejectedValueOnce(new Error('Network Error'));

		const draw = open('order', start);
		draw().submit.saveOrder(false);
		await settle();

		expect(h.error.mock.calls).toEqual([[message]]);
		expect(draw().submit.errorText).toBe('No se pudo guardar el destete');
	});
});

describe('Registrar destete', () => {
	it('sends what the chute measured, places the batches and opens the order', async () => {
		h.post.mockResolvedValueOnce({
			data: { order: { id: 5, code: 'DS-5', weaned_head_count: 2 }, warnings: [{ message: 'Liviana' }] }
		});
		const incident = { type: 'NO_SCALE' as const, detail: null };

		open(
			'register',
			single({
				calves: {
					1: calf({ weight: ' 82,5 ', notWeighed: true, observations: ' renga ' }),
					2: calf({ notWeighed: true })
				},
				weighingIncident: incident
			})
		)().submit.registerWeaning();
		await settle();

		expect(h.post.mock.calls).toEqual([
			[
				'/weaning-orders/register',
				{
					...ORDER,
					completed_by_employee_id: 8,
					animals: [
						{ ...line(1), weight: 82.5, not_weighed: false, observations: 'renga' },
						{ ...line(2), weight: null, not_weighed: true, observations: null }
					],
					weighing_incident: incident
				}
			]
		]);
		expect(h.success.mock.calls).toEqual([['Destete DS-5 registrado: 2 crías destetadas', undefined]]);
		expect(h.warning.mock.calls).toEqual([['Liviana', { duration: 10000 }]]);
		expect(h.navigate.mock.calls).toEqual([['/weaning-orders?orderId=5']]);
		expect(h.afterMove.mock.invocationCallOrder[0]).toBeLessThan(h.navigate.mock.invocationCallOrder[0]);
		expect(invalidated()).toEqual(['weaning-orders', 'births-history', 'weaning-deviations', ...LIVESTOCK]);
	});

	it('names the orders when the calves went to two activities', async () => {
		h.post.mockResolvedValueOnce({
			data: {
				order: { id: 5, code: 'DS-5', destination_activity: { name: 'Recría' } },
				related_orders: [{ id: 6, code: 'DS-6', destination_activity: { id: 1, name: 'Cría' } }],
				warnings: []
			}
		});

		open('register', single())().submit.registerWeaning();
		await settle();

		expect(h.success.mock.calls).toEqual([
			['Destete registrado en 2 órdenes, una por actividad: DS-5 (Recría) y DS-6 (Cría)', { duration: 10000 }]
		]);
	});

	it('keeps the refusal of each calf for the grid, without a toast', async () => {
		h.post.mockRejectedValueOnce(
			refusal({
				message: 'general',
				row_errors: [
					{
						caravana: ' dst-06 ',
						errors: [{ code: 'WEIGHT_MISSING', message: "'DST-06': falta el peso." }, { message: 'otra' }]
					}
				]
			})
		);

		const draw = open('register', single());
		draw().submit.registerWeaning();
		await settle();

		expect(h.error).not.toHaveBeenCalled();
		expect(h.afterMove).not.toHaveBeenCalled();
		expect(draw().submit.rowProblems).toEqual({
			'DST-06': [
				{ code: 'WEIGHT_MISSING', message: 'Falta el peso.' },
				{ code: '', message: 'Otra' }
			]
		});
		expect(draw().submit.errorText).toBe(
			'1 cría tiene un problema: quedó marcada en rojo en la grilla, con el motivo. Volvé para corregirla.'
		);
		draw().submit.reset();
		expect(draw().submit).toMatchObject({ errorText: null, rowProblems: {} });
	});

	it.each([
		[{ errors: { weaning_date: ['Fecha inválida.'] }, message: 'x' }, 'Fecha inválida.'],
		[{ header_errors: [{ message: 'Sin lote.' }], message: 'x' }, 'Sin lote.'],
		[{ message: 'No se puede.' }, 'No se puede.'],
		[undefined, 'No se pudo registrar el destete']
	])('says why it was refused', async (body, message) => {
		h.post.mockRejectedValueOnce(refusal(body));

		open('register', single())().submit.registerWeaning();
		await settle();

		expect(h.error.mock.calls).toEqual([[message]]);
	});
});

describe('Registrar destetadas de una orden abierta', () => {
	const executed = (status = 'EXECUTED') => ({
		data: { data: { weaning_order: { id: 9, code: 'DS-9', status, weaned_now: 2 }, warnings: [] } }
	});

	it('executes the order, saying only what it did not plan', async () => {
		h.post.mockResolvedValueOnce(executed('PARTIAL'));

		open('register', startFromOrder(apiOrder, [1, 2], '/gestation/calves'))().submit.registerWeaning();
		await settle();

		const measured = { destination_key: null, weight: null, not_weighed: false, observations: null };
		expect(h.post.mock.calls).toEqual([
			[
				'/weaning-orders/9/execute',
				{
					weaning_date: '2026-12-26',
					completed_by_employee_id: null,
					caravan_ids: [1, 2],
					animals: [
						{ caravan_id: 1, ...measured, category_id: 2, subcategory_id: null },
						{ caravan_id: 2, ...measured, category_id: null, subcategory_id: null }
					],
					weighing_incident: null
				}
			]
		]);
		expect(h.success.mock.calls).toEqual([['Orden DS-9 ejecutada en parte: 2 crías destetadas']]);
		expect(h.navigate.mock.calls).toEqual([['/gestation/calves']]);
		expect(h.afterMove).toHaveBeenCalledOnce();
	});

	it('sends the batches and the kind of weaning when they are not the planned ones', async () => {
		h.post.mockResolvedValueOnce(executed());
		const start = startFromOrder(apiOrder, [1, 2]);

		open('register', {
			...start,
			header: { ...start.header!, weaningType: 'EARLY' },
			destinationMode: 'single',
			destinations: [existing('z', 50)]
		})().submit.registerWeaning();
		await settle();

		expect(h.post.mock.calls[0][1]).toMatchObject({
			weaning_type: 'EARLY',
			destinations: [target('z', 50)],
			animals: [{ destination_key: 'z' }, { destination_key: 'z' }]
		});
		expect(h.success.mock.calls).toEqual([['Orden DS-9 ejecutada: 2 crías destetadas']]);
		expect(h.navigate.mock.calls).toEqual([['/weaning-orders?orderId=9']]);
	});

	it('shows a refusal in the window, without a toast', async () => {
		h.post.mockRejectedValueOnce(refusal({ message: 'La orden está anulada.' }));

		const draw = open('register', startFromOrder(apiOrder, [1, 2]));
		draw().submit.registerWeaning();
		await settle();

		expect(h.error).not.toHaveBeenCalled();
		expect(draw().submit.errorText).toBe('La orden está anulada.');
	});
});

describe('Lo que falta para poder enviar', () => {
	const NO_CALVES = 'Elegí al menos una cría.';
	const problemsOf = (mode: WeaningFormMode, start: WeaningOrderStart) => open(mode, start)().form.problems;

	it('is told on click, and nothing is sent', () => {
		const { submit } = open('order', single({ calfIds: [] }))();
		submit.saveOrder(true);
		submit.registerWeaning();

		expect(h.post).not.toHaveBeenCalled();
		expect(h.snackbar.mock.calls).toEqual([
			[NO_CALVES, { variant: 'warning' }],
			[NO_CALVES, { variant: 'warning' }]
		]);
	});

	it('lists every problem, in order', () => {
		const empty = { ...existing('x', 0), batchId: null };

		expect(
			problemsOf('order', single({ calfIds: [], header: { ...header, weaningDate: '' }, destinations: [empty] }))
		).toEqual([
			NO_CALVES,
			'Indicá la fecha del destete.',
			'Completá cada lote de destete: uno existente o el nombre de uno nuevo.'
		]);
		expect(
			problemsOf(
				'register',
				single({
					header: { ...header, weaningDate: '2026-12-27' },
					destinationMode: 'per_animal',
					destinations: [{ ...created, isConfined: null }],
					categoryMode: 'DECLARED'
				})
			)
		).toEqual([
			'La fecha de un destete registrado no puede ser futura.',
			'Indicá si cada lote de destete nuevo es a corral o a pastura.',
			'En un destete registrado cada cría dice a qué lote fue.',
			'La categoría cambia: asigná la C/S nueva al menos a una cría, o elegí "No cambia".'
		]);
	});

	it('lets an order be in the future and leave the batch and its management for the chute', () => {
		expect(
			problemsOf(
				'order',
				single({
					header: { ...header, weaningDate: '2027-01-10' },
					destinationMode: 'per_animal',
					destinations: [{ ...created, isConfined: null }]
				})
			)
		).toEqual([]);
	});

	it('only looks at the first batch when there is one for all', () => {
		expect(problemsOf('order', single({ destinations: [existing('a', 30), { ...created, name: ' ' }] }))).toEqual(
			[]
		);
	});
});

describe('De dónde arranca', () => {
	it('a draft comes back with everything it declared', () => {
		const start = startFromDraft(apiOrder);
		const [recria, nuevo, ya] = start.destinations!;

		expect(start).toMatchObject({
			orderId: 9,
			orderCode: 'DS-9',
			calfIds: [1, 2, 3],
			destinationMode: 'per_animal',
			categoryMode: 'DECLARED',
			header: {
				weaningDate: '2026-12-10',
				weaningType: 'TRADITIONAL',
				employeeId: 7,
				completedByEmployeeId: null,
				responsable: '',
				observations: 'nota'
			},
			calves: {
				1: calf({ destinationKey: recria.key, category: { categoryId: 2, subcategoryId: null } }),
				2: calf({ destinationKey: recria.key }),
				3: calf()
			}
		});
		expect([recria, nuevo, ya]).toMatchObject([
			{ kind: 'existing', batchId: 30, name: 'Recría' },
			{ kind: 'new', batchId: null, name: 'Nuevo', isConfined: false },
			{ kind: 'existing', batchId: 44, name: 'Ya creado' }
		]);
	});

	it('an open order starts today, with only the calves chosen', () => {
		const start = startFromOrder(apiOrder, [2], '/volver');

		expect(start).toMatchObject({
			calfIds: [2],
			header: { weaningDate: '2026-12-26', observations: '' },
			returnTo: '/volver',
			sourceOrder: {
				id: 9,
				code: 'DS-9',
				plannedType: 'TRADITIONAL',
				plannedDestinations: 'per_animal|b30,b44,n:nuevo',
				assigneeId: 7
			}
		});
		expect(Object.keys(start.calves!)).toEqual(['2']);
	});

	it('a calf keeps its batch only while that batch is declared', () => {
		const { form } = open(
			'order',
			single({ calves: { 1: calf({ destinationKey: 'a' }), 2: calf({ destinationKey: 'gone' }) } })
		)();

		expect(form.calves).toMatchObject({ 1: { destinationKey: 'a' }, 2: { destinationKey: null } });
		expect(form.toStart(9, 'DS-9')).toMatchObject({
			orderId: 9,
			orderCode: 'DS-9',
			calfIds: [1, 2],
			destinationMode: 'single'
		});
	});
});
