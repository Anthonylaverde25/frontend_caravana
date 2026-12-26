/* Characterization of "Registrar ingreso": what it asks, what it sends and where a refusal is shown. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	success: vi.fn(),
	error: vi.fn(),
	navigate: vi.fn(),
	invalidate: vi.fn(),
	state: null as unknown
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate));
vi.mock('react-router', () => ({
	Navigate: 'Navigate',
	useNavigate: () => h.navigate,
	useLocation: () => ({ state: h.state, pathname: '/entry-orders/register' })
}));
vi.mock('sonner', () => ({ toast: { success: h.success, error: h.error, warning: vi.fn() } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/components/ViewLayout', () => ({ default: 'Layout' }));
vi.mock('@/ui/batches/components/external/CreateExternalBatchDialog', () => ({ default: 'EditTroop' }));
vi.mock('../components/reception/ReceptionRowsSection', () => ({ default: 'Rows' }));
vi.mock('../components/entry-confirm/EntryConfirmSidebar', () => ({ default: 'Sidebar' }));
vi.mock('../components/entry-confirm/EntryTroopContextCard', () => ({ default: 'Troop' }));
vi.mock('../components/entry-confirm/EntryTroopDetailDrawer', () => ({ default: 'Detail' }));
vi.mock('../components/entry-confirm/EntryWeightsCard', () => ({ default: 'Weights' }));
vi.mock('./useDeclaredTroop', () => {
	const context = {
		isMixed: true,
		breeds: [{ position: 1, letter: 'A', label: 'Angus', breedName: 'Angus', colorName: null }],
		categories: [
			{ position: 1, name: 'Novillito', sex: 'M' },
			{ position: 2, name: 'Vaquillona', sex: 'H' }
		],
		needsCategory: false,
		inheritedSex: null,
		minWeight: null,
		maxWeight: null
	};

	return { useDeclaredTroop: (values: unknown) => (values ? { summary: {}, context } : null) };
});

import { nodesOf, render, settle, unmount } from '@/utils/testing/hookHarness';
import { emptyExternalBatchForm } from '@/ui/batches/components/external/externalBatchSchema';
import type { useCategoryWeights } from '../components/entry-confirm/useCategoryWeights';
import type { useDteDraft } from '../components/dte/useDteDraft';
import type { useReceptionRows } from '../components/reception/useReceptionRows';
import RegisterEntryConfirmView from './RegisterEntryConfirmView';

const troop = {
	...emptyExternalBatchForm(),
	provider_id: 2,
	farm_id: 3,
	batch_name_mode: 'CUSTOM',
	batch_name: 'Tropa',
	categories: [
		{ category_id: 21, head_count: 2 },
		{ category_id: 22, head_count: 1 }
	],
	sex_composition: 'MIXED',
	condition: 'GOOD',
	purchase_date: '2026-12-10',
	weighed_at_reception: true,
	breeds: [{ breed_id: 31, color_id: null }]
};
const draw = () => {
	const nodes = nodesOf(render(() => RegisterEntryConfirmView({})));
	const with_ = (prop: string) => nodes.find((n) => n.props && prop in n.props)?.props as never;

	return {
		nodes,
		rows: (with_('expectedLabel') as { draft: ReturnType<typeof useReceptionRows> }).draft,
		dte: (with_('weighing') as { draft: ReturnType<typeof useDteDraft> }).draft,
		weights: (with_('weighing') as { weighing: { props: { weights: ReturnType<typeof useCategoryWeights> } } })
			.weighing.props.weights,
		missing: nodesOf((with_('weighing') as { children: unknown }).children)[0].props as Record<string, unknown> & {
			onFate: (fate: string) => void;
			onReason: (reason: string) => void;
		},
		incomplete: nodesOf((with_('weighing') as { children: unknown }).children)[1]?.props as
			| (Record<string, unknown> & { onCloseNow: (now: boolean) => void; onReason: (reason: string) => void })
			| undefined,
		mismatch: with_('mismatch') as { mismatch: unknown; onRegister: () => void },
		register: (nodesOf((nodes[0].props as { actions: unknown }).actions).at(-1)?.type === 'Icon'
			? null
			: nodesOf((nodes[0].props as { actions: unknown }).actions)[2].props) as {
			onClick: () => void;
			children: string;
		}
	};
};
const send = async () => {
	draw().register.onClick();
	await settle();
	draw();

	return draw();
};
const write = (tags: string) => draw().rows.updateRow(draw().rows.rows[0].key, { caravana: tags });
const number = () => draw().dte.setDteNumber(' D-9 ');

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	h.state = { troop, backTo: '/entry-orders' };
	h.post.mockResolvedValue({
		data: { order: { id: 5, code: 'OI-5', received_count: 3, batch_name: 'Tropa', dtes: [] }, warnings: [] }
	});
});

it('goes back when there is no troop to confirm', () => {
	h.state = null;

	expect(nodesOf(render(() => RegisterEntryConfirmView({})))[0]).toMatchObject({
		type: 'Navigate',
		props: { to: '/batches/external' }
	});
});

it('asks the paper and at least one caravan', async () => {
	const { dte } = await send();
	expect(dte.headerErrors.map((e) => e.field)).toEqual(['dte_number', 'head_count']);

	number();
	draw().dte.setHeadCount('3');
	await send();

	expect(h.error.mock.calls).toEqual([['Cargá la caravana de al menos un animal que ingresó.']]);
	expect(h.post).not.toHaveBeenCalled();
});

it('registers the purchase with its DTE and its animals, averages marked', async () => {
	number();
	write('a1 M\na2 M\na3 H');
	draw().weights.setChoice('BY_CATEGORY');
	draw().weights.setValue('1:M', '210,5');
	draw().rows.updateRow(draw().rows.rows[0].key, { weight: '200' });

	await send();

	const [url, body] = h.post.mock.calls[0];
	expect(url).toBe('/entry-orders/register');
	expect(body).toMatchObject({ provider_id: 2, farm_id: 3, batch_name: 'Tropa', close_incomplete_reason: null });
	expect(body.dte).toEqual({
		dte_number: 'D-9',
		dte_date: '2026-12-20',
		observations: null,
		head_count: 3,
		entered_at: '2026-12-20',
		missing_head_count: 0,
		missing_reason: null,
		animals: [
			expect.objectContaining({ caravana: 'a1', sex: 'M', weight: 200 }),
			expect.objectContaining({ caravana: 'a2', sex: 'M', weight: 210.5, weight_is_average: true }),
			expect.objectContaining({ caravana: 'a3', sex: 'H', weight: null })
		]
	});
	expect(h.success.mock.calls).toEqual([['Ingreso OI-5 registrado: 3 cabezas en Tropa']]);
	expect(h.navigate.mock.calls).toEqual([['/entry-orders?orderId=5', { replace: true }]]);
});

it('settles the caravans missing of the DTE, and the head bought without DTE', async () => {
	number();
	draw().dte.setHeadCount('2');
	write('a1 M');
	await send();
	expect(h.error.mock.calls).toEqual([['Falta 1 caravana del DTE: cargalas, o marcá que no bajó y por qué.']]);

	draw().missing.onFate('DID_NOT_COME');
	draw().incomplete?.onCloseNow(true);
	const { missing, incomplete } = await send();
	expect(missing).toMatchObject({ missing: 1, reasonMissing: true });
	expect(incomplete).toMatchObject({
		message:
			'El DTE declara 2 de 3 cabezas compradas: la orden queda "En espera de DTE" por 1 cabeza, que llegan en otro viaje.',
		reasonMissing: true
	});
	expect(h.post).not.toHaveBeenCalled();

	draw().missing.onReason(' murió ');
	draw().incomplete?.onReason(' no hay más ');
	await send();

	expect(h.post.mock.calls[0][1]).toMatchObject({
		close_incomplete_reason: 'no hay más',
		dte: { head_count: 2, missing_head_count: 1, missing_reason: 'murió' }
	});
});

it('asks before registering more of a category than bought', async () => {
	number();
	write('a1 M\na2 H\na3 H');
	expect((await send()).mismatch.mismatch).toEqual({
		sex: null,
		lines: [{ kind: 'category', what: 'Vaquillona', declared: 1, received: 2 }]
	});
	expect(h.post).not.toHaveBeenCalled();

	draw().mismatch.onRegister();
	await settle();

	expect(h.post).toHaveBeenCalledOnce();
});

const header = { field: 'dte_number', code: 'DUP', message: 'Ya cargado' };
it.each([
	[{ header_errors: [header] }, [header], [], 'Ya cargado'],
	[
		{ errors: { 'dte.dte_date': ['Futura'], 'dte.animals.1.weight': ['mucho'], provider_id: ['no'] } },
		[{ field: 'dte_date', code: 'INVALID', message: 'Futura' }],
		[{ row: 1, field: 'weight', code: 'INVALID', message: 'mucho' }],
		'Futura'
	],
	[
		{ row_errors: [{ row: 0, field: 'caravana', code: 'X', message: 'ya existe' }] },
		[],
		[{ row: 0, field: 'caravana', code: 'X', message: 'ya existe' }],
		'Fila 1: ya existe'
	],
	[undefined, [], [], 'No se pudo registrar el ingreso']
])('shows a refusal where it belongs: %j', async (body, headers, rows, toast) => {
	h.post.mockRejectedValueOnce({ response: { data: body } });
	number();
	write('a1 M\na2 M\na3 H');

	const after = await send();

	expect(after.dte.headerErrors).toEqual(headers);
	expect(after.rows.rowErrors).toEqual(rows);
	expect(h.error.mock.calls).toEqual([[toast]]);
	expect(h.navigate).not.toHaveBeenCalled();
});
