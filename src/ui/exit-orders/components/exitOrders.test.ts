/* Characterization of the sales of livestock: what each screen asks, sends and does with a refusal. */
import { beforeEach, expect, it, vi } from 'vitest';
import type { ExitOrder } from '@/features/exit-orders/types';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	put: vi.fn(),
	toast: vi.fn(),
	navigate: vi.fn(),
	invalidate: vi.fn(),
	close: vi.fn(),
	done: vi.fn(),
	calves: [] as object[],
	bulls: [] as object[],
	caravans: [] as object[],
	preview: {} as object
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate));
vi.mock('react-router', () => ({ useNavigate: () => h.navigate, useLocation: vi.fn(), useParams: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: h.toast, error: vi.fn(), warning: vi.fn() } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1, activeEmployeeId: 9 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post, put: h.put } }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/features/exit-orders/hooks/useExitOrders', () => ({
	EXIT_ORDERS_KEY: 'exit-orders',
	useCalvesAtFoot: (ids: number[]) => ({ data: ids.length > 0 ? h.calves : [] }),
	useExitSaleVoidPreview: () => h.preview
}));
vi.mock('@/features/exit-orders/hooks/useExitServiceForecast', () => ({
	useBullsInService: () => ({ data: h.bulls })
}));
vi.mock('@/features/birth-orders/hooks/useBirthOrders', () => ({ BIRTH_ORDERS_KEY: 'birth-orders' }));
vi.mock('@/features/partners/hooks/usePartners', () => ({ usePartner: () => ({}) }));
vi.mock('@/features/access/useCan', () => ({ useCan: () => () => true }));
vi.mock('@/features/caravans/hooks/useCaravans', () => ({
	useCaravans: () => ({ data: h.caravans, isLoading: false })
}));
vi.mock('@/features/activities/hooks/useActivities', () => ({
	useActivities: () => ({
		data: [
			{
				name: 'Cría',
				batches: [
					{ id: 10, name: 'Vientres', batchTypeCode: 'OPERATIONAL' },
					{ id: 90, name: 'Ventas', batchTypeCode: 'INTERNAL_EXIT' },
					{ id: 91, name: 'Muertes', batchTypeCode: 'INTERNAL_DEATH' }
				]
			}
		]
	})
}));
vi.mock('@/features/caravans/hooks/useRegisterDeath', () => ({
	useDeathCauses: () => ({ data: [{ id: 3, name: 'Timpanismo' }] }),
	useDeathBatches: () => ({ data: [{ id: 91, name: 'Muertes' }] }),
	useRegisterDeath: () => ({})
}));
vi.mock('@/ui/herd/components/death/RegisterDeathAnimalsList', () => ({ default: 'DyingAnimals' }));
vi.mock('@/ui/herd/components/death/RegisterDeathFields', () => ({ default: 'DeathFields' }));
vi.mock('@/components/FullScreenEntryBar', () => ({ default: 'Bar' }));
vi.mock('./load/ExitAnimalsSection', () => ({ default: 'Animals' }));
vi.mock('./load/ExitSaleFields', () => ({ default: 'Sale' }));
vi.mock('./load/ExitPricingDialog', () => ({ default: 'Pricing' }));
vi.mock('./load/ExitPricingFields', () => ({ default: 'PricingFields' }));
vi.mock('./load/ExitOrderPreviewDialog', () => ({ default: 'Preview' }));
vi.mock('./load/ExitInvoiceSummary', () => ({ default: 'Invoice' }));
vi.mock('./load/ExitDteDialog', () => ({ default: 'Dte' }));
vi.mock('./load/ExitDteCard', () => ({ default: 'DteCard' }));
vi.mock('./load/notices/ExitServiceNotices', () => ({ default: 'Notices' }));
vi.mock('./sell/SellAnimalsList', () => ({ default: 'Animals' }));
vi.mock('./sell/SellDteFields', () => ({ default: 'SellDte' }));
vi.mock('./sell/SellSaleFields', () => ({ default: 'SellSale' }));
vi.mock('./detail/void/VoidExitSaleEffects', () => ({ default: 'Effects' }));
vi.mock('@/ui/paddocks/components/shared/BatchEmptyingNotice', () => ({ default: 'Emptying' }));

import { nodesOf, render, settle, unmount } from '@/utils/testing/hookHarness';
import type { ExitLoadForm } from '../hooks/useExitLoadForm';
import RegisterDeathDialog from '@/ui/herd/components/death/RegisterDeathDialog';
import AddExitDteDialog from './detail/AddExitDteDialog';
import ExitLineDeathDialog from './detail/ExitLineDeathDialog';
import VoidExitSaleDialog from './detail/void/VoidExitSaleDialog';
import ExitLoadScreen from './load/ExitLoadScreen';
import SellCaravansDialog from './sell/SellCaravansDialog';

const animal = (id: number, over: object = {}) => ({
	id,
	identification: `A-${id}`,
	category_name: id < 3 ? 'Vaca' : 'Novillo',
	batch_id: 10,
	batch_name: 'Vientres',
	current_weight: id * 100,
	active_gestation: null,
	isDead: () => false,
	hasLeft: () => false,
	...over
});
const line = (id: number, over: object = {}) => ({
	caravan_id: id,
	label: `A-${id}`,
	status: 'PENDING',
	category: { id: 1, name: id < 3 ? 'Vaca' : 'Novillo' },
	from_batch: { id: 10, name: 'Vientres' },
	activity: { id: 1, name: 'Cría' },
	was_pregnant: null,
	last_weight_kg: id * 100,
	price_per_kg: null,
	...over
});
const issued = {
	id: 5,
	code: 'OE-5',
	status: 'PARTIAL',
	buyer: { id: 30, name: 'Frigo' },
	exit_date: '2026-12-22',
	exited_count: 1,
	dte_head_count: 0,
	assignee: null,
	responsable: 'Juan',
	observations: 'ojo',
	animals: [line(1, { price_per_kg: 2000 }), line(2, { status: 'EXITED' }), line(3, { price_per_kg: 3000 })]
} as unknown as ExitOrder;

let component: () => unknown;

const draw = () => nodesOf(render(component));
const part = (type: string) =>
	draw().find((n) => n.type === type)?.props as unknown as Record<string, never> | undefined;
const form = () => part('Animals')!.form as unknown as ExitLoadForm;
const alerts = () =>
	draw()
		.filter((n) => n.props.severity === 'error')
		.map((n) => n.props.children);
const button = (text: string) => draw().find((n) => n.props.children === text && 'onClick' in n.props)!;
const press = async (text: string) => {
	(button(text).props.onClick as () => void)();
	await settle();
};
const open = (next: () => unknown) => {
	unmount();
	component = next;
	draw();
};
type Load = Partial<Parameters<typeof ExitLoadScreen>[0]>;
const load = (props: Load) =>
	open(() =>
		(ExitLoadScreen as (p: object) => unknown)({ mode: 'register', prefill: null, onClose: h.close, ...props })
	);
const send = async () => {
	(part('Bar')!.onPrimary as () => void)();
	await settle();

	return alerts()[0] ?? null;
};
const does = (...steps: ((f: ExitLoadForm) => void)[]) => steps.forEach((step) => step(form()));
const saved = { id: 7, code: 'OE-7', planned_head_count: 2, exited_count: 2, pending_count: 1, status: 'PARTIAL' };
const refusal = (errors: object | undefined, message?: string) => ({ response: { data: { errors, message } } });
const sold = (id: number, over: object = {}) => ({
	caravan_id: id,
	weight_kg: null,
	weight_estimated: false,
	price_per_kg: null,
	amount: null,
	calf_decision: null,
	...over
});

beforeEach(() => {
	vi.resetAllMocks();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	h.calves = [];
	h.bulls = [];
	h.caravans = [1, 2, 3, 4].map((id) => animal(id));
	h.post.mockResolvedValue({ data: saved });
	h.put.mockResolvedValue({ data: saved });
});

it('only offers what can leave, and a whole batch comes without its bulls in service', () => {
	h.caravans.push(
		animal(5, { isDead: () => true }),
		animal(6, { hasLeft: () => true }),
		animal(7, { batch_id: 90 }),
		animal(8, { batch_id: null, batch_name: null })
	);
	h.bulls = [
		{ caravan_id: 4, order_code: 'OS-2', working: true },
		{ caravan_id: 3, order_code: 'OS-3', working: false }
	];
	load({});
	const { candidates, batches } = part('Animals') as unknown as {
		candidates: { row: { caravanId: number; servesIn: string | null } }[];
		batches: object[];
	};
	expect(candidates.map(({ row }) => [row.caravanId, row.servesIn])).toEqual([
		[1, null],
		[2, null],
		[3, null],
		[4, 'OS-2'],
		[8, null]
	]);
	expect(batches).toEqual([{ id: 10, name: 'Vientres', count: 4 }]);

	does((f) => f.addRows([1, 3, 4, 99], { fromBatch: true }));
	expect(form().rows.map((row) => [row.caravanId, row.leaves])).toEqual([
		[1, true],
		[3, true],
		[4, false]
	]);
	does(
		(f) => f.setLeaves([1, 3], false),
		(f) => f.addRows([1, 4])
	);
	expect(form().leaving.map((row) => row.caravanId)).toEqual([1, 4]);
	does((f) => f.removeRows([1]));
	expect(form().rows.map((row) => row.caravanId)).toEqual([3, 4]);
});

it('says what is missing for a sale, one thing at a time', async () => {
	load({});
	expect(await send()).toBe('Agregá los animales que salen.');
	does(
		(f) => f.addRows([1]),
		(f) => f.setLeaves([1], false)
	);
	expect(await send()).toBe('Marcá al menos un animal.');
	does((f) => f.setLeaves([1], true));
	expect(await send()).toBe('Elegí el comprador.');
	does((f) => f.setHeader({ buyerId: 30, exitDate: '' }));
	expect(await send()).toBe('Indicá la fecha.');
	does((f) => f.setHeader({ exitDate: '2026-12-21' }));
	expect(await send()).toBe('La fecha del egreso no puede ser futura.');
	does(
		(f) => f.setHeader({ exitDate: '2026-12-19' }),
		(f) => f.setDte({ number: 'D-1', heads: '0' })
	);
	expect(await send()).toBe('Completá la fecha y las cabezas del DTE, o dejá el número vacío.');
	expect(h.post).not.toHaveBeenCalled();
});

it('registers a sale with each weight, the calves at foot and the DTE by its heads', async () => {
	h.calves = [
		{ mother_id: 1, calf_id: 50, calf_label: 'C-50' },
		{ mother_id: 2, calf_id: 51, calf_label: 'C-51' }
	];
	load({});
	does(
		(f) => f.addRows([1, 2, 3]),
		(f) => f.updateRow(1, { weight: '410,5' }),
		(f) => f.fillLastWeights(),
		(f) => f.setDecision(2, 'STAYS'),
		(f) => f.setPricing({ pricePerKg: '2000' }),
		(f) => f.setHeader({ buyerId: 30, responsable: ' Pedro ', observations: ' ' }),
		(f) => f.setDte({ number: ' D-1 ' })
	);
	expect([part('Bar')!.primaryLabel, form().dte.heads, form().totals]).toEqual([
		'Confirmar venta (4)',
		'4',
		{ heads: 4, calves: 1, weightKg: 910.5, weightEstimated: false, amount: 1821000, withoutAmount: 0 }
	]);
	await send();

	expect(h.post.mock.calls).toEqual([
		[
			'/exit-orders/register',
			{
				exit_date: '2026-12-20',
				exit_batch_id: null,
				lines: [
					sold(1, { weight_kg: 410.5, price_per_kg: 2000, calf_decision: 'WITH_MOTHER' }),
					sold(2, { weight_kg: 200, price_per_kg: 2000, calf_decision: 'STAYS' }),
					sold(3, { weight_kg: 300, price_per_kg: 2000 })
				],
				dte: { dte_number: 'D-1', dte_date: '2026-12-20', head_count: 4 },
				completed_by_employee_id: 9,
				buyer_partner_id: 30,
				employee_id: null,
				responsable: 'Pedro',
				observations: null
			}
		]
	]);
	expect(h.toast.mock.calls).toEqual([['Egreso OE-7 registrado: 2 animal(es)']]);
	expect(h.navigate.mock.calls).toEqual([['/exit-orders?orderId=7']]);
	expect(h.invalidate).toHaveBeenCalledTimes(13);
});

it.each([
	[
		'the truck in kg, spread by the last weighing',
		{ mode: 'PER_KG', pricePerKg: '10', weightSource: 'LOAD', loadKg: '1000' },
		[
			sold(1, { weight_kg: 333.3, weight_estimated: true, price_per_kg: 10 }),
			sold(2, { weight_kg: 666.7, weight_estimated: true, price_per_kg: 10 })
		]
	],
	[
		'so much per head',
		{ mode: 'PER_HEAD', pricePerHead: '500' },
		[sold(1, { amount: 500 }), sold(2, { amount: 500 })]
	],
	[
		'a total, in equal parts without weights',
		{ mode: 'TOTAL', total: '1001' },
		[sold(1, { amount: 500.5 }), sold(2, { amount: 500.5 })]
	],
	[
		'a price by category',
		{ mode: 'PER_CATEGORY', categoryPrices: { Vaca: '7' } },
		[sold(1, { price_per_kg: 7 }), sold(2, { price_per_kg: 7 })]
	],
	['no price yet', { mode: 'NONE' }, [sold(1), sold(2)]]
])('charges %s', async (_, pricing, lines) => {
	load({ prefill: { buyerId: 30, rows: [{ caravanId: 1 }, { caravanId: 2 }, { caravanId: 99 }] } });
	does((f) => f.setPricing(pricing as never));
	await send();

	expect(h.post.mock.calls[0][1].lines).toEqual(lines);
	expect(h.post.mock.calls[0][1].dte).toBeNull();
});

it('issues an order with the agreed price, counting on the last weighing', async () => {
	load({ mode: 'issue' });
	expect([form().pricing.mode, form().pricingGap]).toEqual(['NONE', null]);
	does(
		(f) => f.addRows([1, 3]),
		(f) => f.setHeader({ buyerId: 30, exitDate: '2027-01-05', employeeId: 4, responsable: 'Juan' }),
		(f) => f.setPricing({ mode: 'PER_CATEGORY', categoryPrices: { Novillo: '3000' } })
	);
	expect(form().totals).toMatchObject({ weightKg: 400, weightEstimated: true, amount: 900000, withoutAmount: 1 });
	await send();

	expect(h.post.mock.calls).toEqual([
		[
			'/exit-orders',
			{
				buyer_partner_id: 30,
				employee_id: 4,
				responsable: null,
				observations: null,
				exit_date: '2027-01-05',
				caravan_ids: [1, 3],
				agreed_prices: [{ caravan_id: 3, price_per_kg: 3000 }]
			}
		]
	]);
	expect(h.toast.mock.calls).toEqual([['Orden OE-7 emitida: 2 animales']]);
	expect(h.invalidate).toHaveBeenCalledOnce();
});

it('editing an order starts from it', async () => {
	load({ mode: 'issue', order: issued });
	expect([part('Bar')!.title, part('Bar')!.primaryLabel]).toEqual(['Editar orden OE-5', 'Guardar cambios']);
	await send();

	expect(h.put.mock.calls).toEqual([
		[
			'/exit-orders/5',
			{
				buyer_partner_id: 30,
				employee_id: null,
				responsable: 'Juan',
				observations: 'ojo',
				exit_date: '2026-12-22',
				caravan_ids: [1, 2, 3],
				agreed_prices: [
					{ caravan_id: 1, price_per_kg: 2000 },
					{ caravan_id: 2, price_per_kg: 2000 },
					{ caravan_id: 3, price_per_kg: 3000 }
				]
			}
		]
	]);
	expect(h.toast.mock.calls).toEqual([['Orden OE-7 actualizada']]);
});

it('a load takes the pending ones that went up, today', async () => {
	load({ mode: 'execute', order: issued });
	expect(form().rows.map((row) => row.caravanId)).toEqual([1, 3]);
	expect(form().pricing).toMatchObject({ mode: 'PER_CATEGORY', categoryPrices: { Vaca: '2000', Novillo: '3000' } });
	does((f) => f.setLeaves([1, 3], false));
	expect(await send()).toBe('Marcá los animales que subieron.');
	does((f) => f.setLeaves([3], true));
	await send();

	expect(h.post.mock.calls).toEqual([
		[
			'/exit-orders/5/execute',
			{
				exit_date: '2026-12-20',
				exit_batch_id: null,
				lines: [sold(3, { price_per_kg: 3000 })],
				dte: null,
				completed_by_employee_id: 9
			}
		]
	]);
	expect(h.toast.mock.calls).toEqual([['Salida registrada en OE-7: quedan 1 pendientes']]);
});

it('a refusal goes to its rows, or over the sheet', async () => {
	load({ prefill: { buyerId: 30, rows: [{ caravanId: 1 }, { caravanId: 2 }, { caravanId: 3 }] } });
	does((f) => f.setLeaves([1], false));
	const refuse = async (error: unknown) => {
		h.post.mockRejectedValueOnce(error);

		return { said: await send(), errors: form().errors };
	};

	expect(await refuse(refusal({ 'lines.1.weight_kg': ['Pesa mucho.'] }, 'Hay errores.'))).toEqual({
		said: null,
		errors: { byRow: { 3: { weight_kg: 'Pesa mucho.' } }, general: {} }
	});
	does((f) => f.updateRow(3, { weight: '300' }));
	expect(form().errors.byRow[3]).toEqual({});

	expect(await refuse(refusal({ 'dte.dte_number': ['Ya existe.'], 'lines.0': ['No puede salir.'] }))).toEqual({
		said: 'Ya existe.',
		errors: { byRow: { 2: { caravan_id: 'No puede salir.' } }, general: { 'dte.dte_number': 'Ya existe.' } }
	});
	expect((await refuse(refusal(undefined, 'La orden está cerrada.'))).said).toBe('La orden está cerrada.');
	expect((await refuse(new Error('red'))).said).toBe('No se pudo guardar.');
	expect(h.navigate).not.toHaveBeenCalled();
});

it('an issued order names its rows by the animals sent', async () => {
	load({ mode: 'issue', prefill: { buyerId: 30, rows: [{ caravanId: 1 }, { caravanId: 2 }] } });
	h.post.mockRejectedValueOnce(refusal({ 'caravan_ids.1': ['Está en otra orden.'] }));
	await send();

	expect(form().errors.byRow).toEqual({ 2: { caravan_id: 'Está en otra orden.' } });
});

const sell = () => {
	const ids = [1, 2, 99];
	open(() => SellCaravansDialog({ open: true, onClose: h.close, caravanIds: ids, onDone: h.done }));
};

it('"Vender" registers the sale from the herd', async () => {
	sell();
	const confirm = () => press('Confirmar venta (2)');
	await confirm();
	expect(alerts()).toEqual(['Elegí el comprador.']);
	does((f) => f.setHeader({ buyerId: 30 }));

	h.post.mockRejectedValueOnce(refusal({ 'lines.1.weight_kg': ['Pesa mucho.'] }));
	await confirm();
	expect(alerts()).toEqual(['Hay animales con errores.']);
	h.post.mockRejectedValueOnce(refusal({ exit_date: ['Fecha inválida.'] }));
	await confirm();
	expect(alerts()).toEqual(['Fecha inválida.']);
	h.post.mockRejectedValueOnce(new Error('red'));
	await confirm();
	expect(alerts()).toEqual(['No se pudo registrar el egreso.']);
	expect(h.close).not.toHaveBeenCalled();

	await confirm();
	expect(h.post.mock.lastCall![1]).toMatchObject({ buyer_partner_id: 30, lines: [sold(1), sold(2)] });
	expect([h.close, h.done].map((f) => f.mock.calls.length)).toEqual([1, 1]);
});

it('"Abrir en pantalla completa" carries what was chosen', async () => {
	sell();
	does(
		(f) => f.setHeader({ buyerId: 30 }),
		(f) => f.updateRow(2, { weight: '210' }),
		(f) => f.setDecision(1, 'STAYS'),
		(f) => f.setDte({ number: 'D-1' })
	);
	await press('Abrir en pantalla completa');
	const [path, { state }] = h.navigate.mock.lastCall!;

	expect([path, state.exitPrefill]).toEqual([
		'/exit-orders/register',
		{
			buyerId: 30,
			exitDate: '2026-12-20',
			rows: [
				{ caravanId: 1, weight: '' },
				{ caravanId: 2, weight: '210' }
			],
			calfDecisions: { 1: 'STAYS' },
			pricing: form().pricing,
			dte: { number: 'D-1', date: '2026-12-20', heads: '' }
		}
	]);

	load({ prefill: { ...state.exitPrefill, dte: { number: 'D-1', date: '2026-12-18', heads: '9' } } });
	expect([form().rows[1].weight, form().decisions, form().dte]).toEqual([
		'210',
		{ 1: 'STAYS' },
		{ number: 'D-1', date: '2026-12-18', heads: '9', headsTouched: true }
	]);
});

const field = (label: string) => draw().find((n) => n.props.label === label)!.props as Record<string, never>;
const write = (label: string, value: string) => (field(label).onChange as (e: object) => void)({ target: { value } });

it('a DTE loaded later comes with the head that left', async () => {
	const order = { ...issued, exited_count: 5, dte_head_count: 2 } as ExitOrder;
	open(() => (AddExitDteDialog as (p: object) => unknown)({ order, onClose: h.close }));
	expect([field('Fecha').value, field('Cabezas').value]).toEqual(['2026-12-20', '3']);

	write('Fecha', '');
	write('Cabezas', '0');
	await press('Cargar DTE');
	expect(['Número de DTE', 'Fecha', 'Cabezas'].map((label) => field(label).helperText)).toEqual([
		'Indicá el número del DTE.',
		'Indicá la fecha del DTE.',
		'Indicá las cabezas del DTE.'
	]);
	write('Número de DTE', ' D-2 ');
	write('Fecha', '2026-12-19');
	write('Cabezas', '3');
	h.post.mockRejectedValueOnce(refusal({ dte_number: ['Ya existe.'] }));
	await press('Cargar DTE');
	expect(field('Número de DTE').helperText).toBe('Ya existe.');
	h.post.mockRejectedValueOnce(refusal(undefined, 'La orden está anulada.'));
	await press('Cargar DTE');
	expect(alerts()).toEqual(['La orden está anulada.']);
	h.post.mockRejectedValueOnce(new Error('red'));
	await press('Cargar DTE');
	expect(alerts()).toEqual(['No se pudo cargar el DTE.']);

	await press('Cargar DTE');
	expect(h.post.mock.lastCall).toEqual([
		'/exit-orders/5/dtes',
		{ dte_number: 'D-2', dte_date: '2026-12-19', head_count: 3, observations: null }
	]);
	expect(h.toast.mock.calls).toEqual([['DTE D-2 cargado']]);
	expect(h.close).toHaveBeenCalledOnce();
});

it('voiding a sale asks why and has its DTE acknowledged', async () => {
	h.preview = { data: { can_void: true, dte_numbers: ['D-1'], blockers: [], effects: [], head_count: 2 } };
	open(() => (VoidExitSaleDialog as (p: object) => unknown)({ order: issued, onClose: h.close }));
	const submit = async () => {
		const { onClick } = draw()
			.filter((n) => n.props.variant === 'contained')
			.at(-1)!.props as { onClick: () => void };
		onClick();
		await settle();
	};
	await submit();
	expect(h.post).not.toHaveBeenCalled();
	const reason = draw().find((n) => typeof n.props.label === 'string' && /otivo/.test(n.props.label))!;
	(reason.props.onChange as (e: object) => void)({ target: { value: ' error ' } });
	await submit();
	expect(h.post).not.toHaveBeenCalled();

	const effects = part('Effects') as unknown as Record<string, unknown>;
	const acknowledge = Object.values(effects).find((value) => typeof value === 'function') as (on: boolean) => void;
	acknowledge(true);
	h.post.mockRejectedValueOnce(refusal({ a: ['Uno.'], b: ['Dos.'] }));
	await submit();
	expect(alerts()).toEqual(['Uno. Dos.']);
	h.post.mockRejectedValueOnce(new Error('red'));
	await submit();
	expect(alerts()).toEqual(['No se pudo anular la venta.']);

	await submit();
	expect(h.post.mock.lastCall).toEqual(['/exit-orders/5/void', { reason: 'error', dte_acknowledged: true }]);
	expect(h.toast.mock.calls).toEqual([['Venta OE-7 anulada: los animales volvieron']]);
	expect(h.close).toHaveBeenCalledOnce();
});

it('an animal of an order that dies leaves it, and a refusal is told in the dialog', async () => {
	const props = { order: issued, line: issued.animals[0], onClose: h.close };
	open(() => RegisterDeathDialog(ExitLineDeathDialog(props).props));
	const fields = () => part('DeathFields') as unknown as { form: object; onChange: (form: object) => void };
	fields().onChange({ ...fields().form, causeId: 3 });
	const said = () => alerts().flat().filter(Boolean);
	const submit = async () => {
		const { onClick } = draw()
			.filter((n) => n.props.variant === 'contained')
			.at(-1)!.props as { onClick: () => void };
		onClick();
		await settle();
	};

	h.post.mockRejectedValueOnce(refusal(undefined, 'La orden está cerrada.'));
	await submit();
	expect(JSON.stringify(said())).toContain('La orden está cerrada.');
	h.post.mockRejectedValueOnce(refusal({ death_date: ['Antes del último pesaje.'] }));
	await submit();
	expect(JSON.stringify(said())).toContain('Antes del último pesaje.');
	h.post.mockRejectedValueOnce(new Error('red'));
	await submit();
	expect(JSON.stringify(said())).toContain('No se pudo registrar la muerte.');
	expect(h.close).not.toHaveBeenCalled();

	await submit();
	expect(h.post.mock.lastCall).toEqual([
		'/exit-orders/5/animals/1/death',
		{ death_date: '2026-12-20', death_cause_id: 3, observations: null, death_batch_id: null }
	]);
	expect(h.close).toHaveBeenCalledOnce();
});
