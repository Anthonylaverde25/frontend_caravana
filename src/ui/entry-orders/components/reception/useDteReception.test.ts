/* Characterization of the reception of a DTE: what is checked, what is sent and where a refusal is shown. */
import { beforeEach, expect, it, vi } from 'vitest';
import type { EntryOrder, EntryOrderDte } from '@/features/entry-orders/types';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	success: vi.fn(),
	error: vi.fn(),
	warning: vi.fn(),
	done: vi.fn(),
	invalidate: vi.fn()
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => ({
	...(await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate),
	useQuery: () => ({ data: undefined })
}));
vi.mock('sonner', () => ({ toast: { success: h.success, error: h.error, warning: h.warning } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1, activeEmployeeId: 6 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@/features/batches/hooks/usePurchaseDestinationBatches', () => ({
	usePurchaseDestinationBatches: () => ({
		batches: [
			{ id: 10, name: 'Norte' },
			{ id: 11, name: 'Sur' }
		]
	})
}));

import { render, settle, unmount } from '@/utils/testing/hookHarness';
import { useDteReception } from './useDteReception';

const dte = (over: Partial<EntryOrderDte> = {}) =>
	({
		id: 7,
		dte_number: 'D-7',
		dte_date: '2026-12-01',
		head_count: 4,
		pending_count: 4,
		uncaravaned_count: 0,
		pending_by_batch: [],
		heads_received_at: null,
		...over
	}) as EntryOrderDte;
const order = (over: Partial<EntryOrder> = {}) =>
	({
		id: 3,
		code: 'OI-3',
		sex_composition: 'MIXED',
		male_count: null,
		female_count: null,
		categories: [{ position: 1, name: 'Ternero', sex: 'BOTH', head_count: 4 }],
		breeds: [{ position: 1, letter: 'A', label: 'Angus', breed_name: 'Angus', color_name: null }],
		destinations: [],
		batch: null,
		batch_name: 'T-3',
		assignee: null,
		min_weight: null,
		max_weight: null,
		...over
	}) as unknown as EntryOrder;
const to = (id: number, sex: 'ALL' | 'M' | 'H' = 'ALL') => ({
	category_position: 1,
	breed_position: null,
	sex_scope: sex,
	batch: { id, name: id === 10 ? 'Norte' : 'Sur' }
});
const bySex = { destinations: [to(10, 'M'), to(11, 'H')] } as Partial<EntryOrder>;

type Options = Parameters<typeof useDteReception>[3];
type Setup = [EntryOrder, EntryOrderDte, Options?];
const drawer = (...[o, d, options]: Setup) => {
	const draw = () => render(() => useDteReception(o, d, h.done, options));
	draw();

	return draw;
};
type Draw = ReturnType<typeof drawer>;
const write = (draw: Draw, tags: string) => draw().rows.updateRow(draw().rows.rows[0].key, { caravana: tags });
const send = async (draw: Draw, averageOf?: () => number) => {
	draw().submit(averageOf);
	await settle();

	return draw();
};
const withCaravans: Options = { withCaravansAlways: true };
const identifying = { pending_count: 0, uncaravaned_count: 3, heads_received_at: '2026-12-05' };
const base = {
	method: 'MANUAL',
	received_at: '2026-12-20',
	dte_id: 7,
	animals: [],
	received_head_count: null,
	missing_head_count: 0,
	reason: null,
	tri_number: null,
	heads_by_batch: [],
	destination_reason: null,
	completed_by_employee_id: 6
};
const animal = (caravana: string, sex: 'M' | 'H' | null = null, over = {}) => ({
	caravana,
	sex,
	breed_position: null,
	category_position: null,
	weight: null,
	body_condition: null,
	arrival_findings: [],
	...over
});
const sent = () => h.post.mock.calls.map(([url, body]) => [url, body]);

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date(2026, 11, 20, 22, 30));
	h.post.mockResolvedValue({ data: { order: { code: 'OI-3', status_label: 'Completa' }, warnings: [] } });
});

it('receives by count: the head that arrived close the DTE', async () => {
	const draw = drawer(order(), dte());
	draw().setHeads('3');
	draw().setNote(' una muerta ');

	await send(draw);

	expect(sent()).toEqual([['/entry-orders/3/receive', { ...base, received_head_count: 3, reason: 'una muerta' }]]);
	expect(h.success.mock.calls).toEqual([['3 cabezas recibidas. Orden OI-3: completa.']]);
	expect(h.done).toHaveBeenCalledOnce();
});

it.each(['', '2.5', '-1', 'x'])('asks how many head arrived: %j', async (heads) => {
	const draw = drawer(order(), dte());
	draw().setHeads(heads);

	expect((await send(draw)).headsError).toBe('Indicá cuántas cabezas llegaron.');
	expect(h.post).not.toHaveBeenCalled();
});

it('splits the head counted among the batches of the plan', async () => {
	const draw = drawer(order(bySex), dte());
	draw().setHeads('4');
	expect(draw().splitBatches.map((b) => [b.key, b.name, b.rules])).toEqual([
		[10, 'Norte', ['Ternero · machos']],
		[11, 'Sur', ['Ternero · hembras']]
	]);

	draw().setBatchHeads(10, '1.5');
	expect((await send(draw)).splitError).toBe('Las cabezas por lote son números enteros.');

	draw().setBatchHeads(10, '1');
	expect((await send(draw)).splitError).toBe('Las cabezas por lote suman 1, pero llegaron 4.');
	expect(h.post).not.toHaveBeenCalled();

	draw().setBatchHeads(11, '3');
	await send(draw);

	expect(sent()[0][1]).toEqual({
		...base,
		received_head_count: 4,
		heads_by_batch: [
			{ batch_id: 10, head_count: 1 },
			{ batch_id: 11, head_count: 3 }
		]
	});
});

it('sends a one-off destination as the batch of the count, and a lasting one as the plan', async () => {
	const draw = drawer(order({ destinations: [to(10)] } as Partial<EntryOrder>), dte());
	draw().setHeads('4');
	draw().destination.pickSingle(11);
	draw().destination.setReason(' lleno ');
	expect(draw().destination).toMatchObject({ plannedLabel: 'Norte', currentLabel: 'Sur', oneOff: true });

	await send(draw);
	draw().destination.setScope('FORWARD');
	await send(draw);

	const rules = [{ category_position: 1, breed_position: null, sex_scope: 'ALL', destination_batch_id: 11 }];
	const counted = { ...base, received_head_count: 4, destination_reason: 'lleno' };
	expect(sent().map(([, body]) => body)).toEqual([
		{ ...counted, heads_by_batch: [{ batch_id: 11, head_count: 4 }] },
		{ ...counted, destinations: rules }
	]);
});

it('receives by caravan: what is missing stays in transit', async () => {
	const draw = drawer(order(), dte(), withCaravans);
	expect((await send(draw)).headerError).toBe(
		'Cargá al menos una caravana, o usá "Recibir" para confirmar sólo las cabezas.'
	);

	write(draw, 'a1 M\na2 hembra\na3');
	draw().rows.updateRow(draw().rows.rows[0].key, { weight: '180,5', body_condition: '3.5' });
	draw().setTriNumber('TRI-1');
	expect(draw()).toMatchObject({
		caravans: 3,
		received: 3,
		missing: 1,
		excess: 0,
		caravansExpected: 4,
		caravansExpectedLabel: 'en tránsito'
	});

	await send(draw, () => 170);

	expect(sent()[0][1]).toEqual({
		...base,
		tri_number: 'TRI-1',
		animals: [
			animal('a1', 'M', { weight: 180.5, body_condition: 3.5 }),
			animal('a2', 'H', { weight: 170, weight_is_average: true }),
			animal('a3', null, { weight: 170, weight_is_average: true })
		]
	});
	expect(h.success.mock.calls).toEqual([['3 caravanas cargadas. Orden OI-3: completa.']]);
});

it('declares the missing head as not arriving only with why', async () => {
	const draw = drawer(order(), dte(), withCaravans);
	write(draw, 'a1 a2');
	draw().setMissingFate('NOT_ARRIVING');
	expect((await send(draw)).headerError).toBe('Indicá por qué las 2 cabezas que faltan no van a llegar.');

	write(draw, 'a1 a9');
	draw().setMissingReason(' murieron ');
	await send(draw);

	expect(sent()[0][1]).toMatchObject({ missing_head_count: 1, reason: 'murieron' });
	expect(h.success.mock.calls).toEqual([['3 caravanas cargadas · 1 cabeza no llegará. Orden OI-3: completa.']]);
});

it('gives each caravan its batch when it goes elsewhere than the plan', async () => {
	const draw = drawer(
		order({ destinations: [to(10)] } as Partial<EntryOrder>),
		dte({ pending_count: 2 }),
		withCaravans
	);
	write(draw, 'a1 M\na2 H');
	draw().destination.pickSingle(11);
	expect(draw().deviatedCaravans).toBe(2);
	await send(draw);

	draw().destination.setChoice('BY_ANIMAL');
	draw().destination.setRowLot(draw().rows.rows[1], 'transit');
	await send(draw);

	expect(sent().map(([, body]) => body.animals)).toEqual([
		[animal('a1', 'M', { batch_id: 11 }), animal('a2', 'H', { batch_id: 11 })],
		[animal('a1', 'M', { batch_id: 11 }), animal('a2', 'H', { to_transit: true })]
	]);
});

it('does not send a row with data and no caravan', async () => {
	const draw = drawer(order(), dte(), withCaravans);
	write(draw, 'a1');
	draw().rows.updateRow(draw().rows.rows[1].key, { weight: '100' });

	expect((await send(draw)).headerError).toBe(
		'Hay 1 renglón con datos y sin caravana: escribí la caravana o borrá lo cargado.'
	);
	expect(h.post).not.toHaveBeenCalled();
});

it('identifies head already received, with the day they arrived', async () => {
	const draw = drawer(order(), dte(identifying));
	expect(draw()).toMatchObject({
		identifying: true,
		expected: 3,
		receivedAt: '2026-12-05',
		caravansExpectedLabel: 'sin caravana'
	});
	expect((await send(draw)).headerError).toBe('Cargá la caravana de al menos una de las cabezas recibidas.');

	write(draw, 'a1 a2 a3 a4');
	expect((await send(draw)).headerError).toBe('Hay 3 cabezas sin caravana: cargaste 4 caravanas.');

	draw().rows.removeRow(draw().rows.rows[3].key);
	draw().setNote('no se manda');
	await send(draw);

	expect(sent()).toEqual([
		[
			'/entry-orders/3/receive',
			{ ...base, received_at: '2026-12-05', animals: [animal('a1'), animal('a2'), animal('a3')] }
		]
	]);
});

it('identifying head pending in several batches, each caravan says which', async () => {
	const pending = [10, 11].map((id) => ({ batch: { id, name: null }, head_count: 1 }));
	const draw = drawer(order(bySex), dte({ ...identifying, pending_by_batch: pending } as Partial<EntryOrderDte>));
	write(draw, 'a1 H\na2 M\na3');
	draw().destination.setRowLot(draw().rows.rows[1], '11');

	await send(draw);

	expect(sent()[0][1].animals).toEqual([
		animal('a1', 'H', { batch_id: 11 }),
		animal('a2', 'M', { batch_id: 11 }),
		animal('a3', null, { batch_id: 10 })
	]);
});

it('a trip leaves nothing in transit and is sent through its own sender', async () => {
	const sender = { send: vi.fn(), isPending: true };
	const draw = drawer(order(), dte(), { withCaravansAlways: true, allTagged: true, sender });
	write(draw, 'a1 a2');
	expect(draw()).toMatchObject({ isPending: true, caravansExpectedLabel: 'del DTE' });
	expect((await send(draw)).headerError).toBe('Faltan 2 caravanas: cargalas, o marcá que no bajaron y por qué.');

	draw().setMissingFate('NOT_ARRIVING');
	draw().setMissingReason('se quedaron');
	await send(draw);

	expect(sender.send).toHaveBeenCalledOnce();
	expect(sender.send.mock.calls[0][0]).toEqual({
		...base,
		animals: [animal('a1'), animal('a2')],
		missing_head_count: 2,
		reason: 'se quedaron'
	});
	expect(h.post).not.toHaveBeenCalled();
});

const headerError = (field: string) => ({ header_errors: [{ field, code: 'X', message: 'No va' }] });
const rowError = { row: 1, field: 'caravana', code: 'X', message: 'ya existe' };
const nothing = { headsError: null, splitError: null, headerError: null };
const fallback = 'No se pudo registrar la recepción';
it.each([
	[headerError('received_head_count'), { ...nothing, headsError: 'No va' }, [], 'No va'],
	[headerError('heads_by_batch'), { ...nothing, splitError: 'No va' }, [], 'No va'],
	[headerError('received_at'), { ...nothing, headerError: 'No va' }, [], 'No va'],
	[{ message: 'm', row_errors: [rowError] }, nothing, [rowError], 'Fila 2: ya existe'],
	[{ message: 'Cerrada' }, { ...nothing, headerError: 'Cerrada' }, [], 'Cerrada'],
	[
		{ message: 'inválido', errors: { 'animals.1.weight': ['mucho'] } },
		{ ...nothing, headerError: 'inválido' },
		[{ row: 1, field: 'weight', code: 'INVALID', message: 'mucho' }],
		'Fila 2: mucho'
	],
	[undefined, nothing, [], fallback]
])('shows a refusal where it belongs: %j', async (body, shown, rows, toast) => {
	h.post.mockRejectedValueOnce({ response: { data: body } });
	const draw = drawer(order(), dte(), withCaravans);
	write(draw, 'a1 a2');

	const after = await send(draw);

	expect({ headsError: after.headsError, splitError: after.splitError, headerError: after.headerError }).toEqual(
		shown
	);
	expect(after.rows.rowErrors).toEqual(rows);
	expect(h.error.mock.calls).toEqual([[toast]]);
	expect(h.done).not.toHaveBeenCalled();
});
