/* Characterization of the assignment of purchased animals to own batches: what it lists and sends. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	invalidate: vi.fn(),
	search: '',
	batches: [] as object[],
	caravans: [] as object[]
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate));
vi.mock('@mui/material', async (original) => {
	const theme = (await import('@mui/material/styles')).createTheme();

	return { ...(await original<object>()), useTheme: () => theme };
});
vi.mock('react-router', () => ({ useSearchParams: () => [new URLSearchParams(h.search)] }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('src/components/ViewLayout', () => ({ default: 'Layout' }));
vi.mock('@/components/ViewLayout', () => ({ default: 'Layout' }));
vi.mock('@/components/sheet-grid/ResponsiveTableContainer', () => ({ default: 'TableBox' }));
vi.mock('@/features/batches/hooks/useBatches', () => ({ useBatches: () => ({ data: h.batches }) }));
vi.mock('@/features/caravans/hooks/useCaravans', () => ({ useCaravans: () => ({ data: h.caravans }) }));
vi.mock('@/features/partners/hooks/usePartners', () => ({
	usePartners: () => ({ data: [{ id: 7, name: 'Trébol', cuit: '30-1' }] })
}));
vi.mock('src/ui/batches/components/CreateBatchDialog', () => ({ default: 'Create' }));
vi.mock('src/ui/batches/components/external/OwnBatchPickerDialog', () => ({ default: 'Picker' }));
vi.mock('@/ui/batches/components/CreateBatchDialog', () => ({ default: 'Create' }));
vi.mock('@/ui/batches/components/external/OwnBatchPickerDialog', () => ({ default: 'Picker' }));

import { entered, nodesOf, render, settle, textOf, unmount, type DrawnNode } from '@/utils/testing/hookHarness';
import ExternalBatchAssignmentView from './ExternalBatchAssignmentView';

const batch = (id: number, name: string, over: object = {}) => ({
	id,
	name,
	provider_id: null,
	is_active: true,
	...over
});
const animal = (id: number, batch_id: number, over: object = {}) => ({
	id,
	batch_id,
	identification: `E-${id}`,
	category: 'Ternero',
	breed: 'Angus',
	sex: 'M',
	teeth: 2,
	entry_weight: 180,
	...over
});
const tree = () => render(() => entered(ExternalBatchAssignmentView()));
const nodes = () => nodesOf(tree());
const act = (node: DrawnNode, handler: string, ...args: unknown[]) =>
	(node.props[handler] as (...args: unknown[]) => void)(...args);
const byText = (text: string) =>
	nodes().find((n) => typeof n.props.onClick === 'function' && textOf(n).trim() === text && !('hover' in n.props))!;
const press = async (text: string) => {
	act(byText(text), 'onClick');
	await settle();
};
const part = (type: string) => nodes().find((n) => n.type === type)!;
const rows = () => nodes().filter((n) => 'hover' in n.props && 'onClick' in n.props);
const tags = () => rows().map((row) => /#(E-\d+)/.exec(textOf(row))![1]);
const toggle = (tag: string) => act(rows().find((row) => textOf(row).includes(`#${tag}`))!, 'onClick');
const boxes = () => nodes().filter((n) => typeof n.props.onChange === 'function' && 'indeterminate' in n.props);
const selects = () => nodes().filter((n) => n.props.displayEmpty);
const search = (value: string) =>
	act(nodes().find((n) => /^Buscar por/.test(String(n.props.placeholder)))!, 'onChange', { target: { value } });
/** What is on screen: a closed dialog keeps its content in the tree. */
const alerts = () => {
	const inClosed = nodes()
		.filter((n) => n.props.open === false)
		.flatMap((dialog) => nodesOf(dialog.props.children).filter((n) => n.props.severity)).length;
	const all = nodes().filter((n) => n.props.severity);

	return all.slice(0, all.length - inClosed).map((n) => [n.props.severity, textOf(n)]);
};
const counted = () =>
	nodes()
		.map(textOf)
		.find((text) => /^\d+ seleccionadas?$/.test(text));
const confirming = () => nodes().some((n) => n.props.open === true && /Confirmar Asignación/.test(textOf(n)));
const refusal = (message?: string) => ({ response: { data: { message } } });

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	h.search = '';
	h.post.mockResolvedValue({ data: { message: 'Se asignaron 2.' } });
	h.batches = [
		batch(1, 'Recría'),
		batch(2, 'Cerrado', { is_active: false }),
		batch(10, 'Compra A', { provider_id: 7, provider_name: 'Trébol', farm_name: 'Norte' }),
		batch(11, 'Compra B', { provider_id: 7, provider_name: 'Trébol' }),
		batch(12, 'Compra C', { provider_id: 5, provider_name: 'Don Pedro' })
	];
	h.caravans = [
		animal(1, 10),
		animal(2, 10, { sex: 'F', category_name: 'Vaquillona', subcategory_name: 'Reposición', breed: null }),
		animal(3, 11, { category: null, renspa: '01.1', entry_weight: null }),
		animal(4, 12, { breed: 'Hereford' }),
		animal(5, 1)
	];
});

it('lists the purchased animals and finds them by any of their words', () => {
	expect(tags()).toEqual(['E-1', 'E-2', 'E-3', 'E-4']);
	const found = (term: string) => {
		search(term);
		return tags();
	};
	expect(found(' hereford ')).toEqual(['E-4']);
	expect(found('REPOSI')).toEqual(['E-2']);
	expect(found('compra b')).toEqual(['E-3']);
	expect(found('trébol')).toEqual(['E-1', 'E-2', 'E-3']);
	expect(found('e-4')).toEqual(['E-4']);
	expect(found('nada')).toEqual([]);
	expect(textOf(tree())).toContain('No se encontraron caravanas externas con los filtros actuales.');
});

it('filters by supplier and by batch, and opens on the batch of an order', () => {
	const [supplier, lot] = selects();
	act(supplier, 'onChange', { target: { value: 5 } });
	expect(tags()).toEqual(['E-4']);
	act(supplier, 'onChange', { target: { value: '' } });
	act(lot, 'onChange', { target: { value: 11 } });
	expect(tags()).toEqual(['E-3']);

	unmount();
	h.search = 'batchId=10';
	expect(tags()).toEqual(['E-1', 'E-2']);
});

it('groups them by supplier, in order, and by batch', async () => {
	await press('Proveedor → Lotes');
	const text = textOf(tree());
	expect(tags()).toEqual(['E-4', 'E-1', 'E-2', 'E-3']);
	expect(text).toContain('Don Pedro1 lote • 1 cabezas');
	expect(text).toContain('Trébol2 lotes • 3 cabezas');
	expect(text).toContain('Establecimiento: Norte');

	act(boxes()[1], 'onChange');
	expect([counted(), boxes()[1].props.checked]).toEqual(['2 seleccionadas', true]);
	toggle('E-1');
	expect([boxes()[1].props.checked, boxes()[1].props.indeterminate]).toEqual([false, true]);
	act(boxes()[1], 'onChange');
	act(boxes()[1], 'onChange');
	expect(counted()).toBeUndefined();

	search('nada');
	expect(textOf(tree())).toContain('No se encontraron proveedores con caravanas elegibles.');
});

it('marks a page, everything, and keeps what a filter hides', async () => {
	h.caravans = Array.from({ length: 20 }, (_, i) => animal(i + 1, 10));
	expect(rows()).toHaveLength(15);
	act(boxes()[0], 'onChange');
	expect(counted()).toBe('15 seleccionadas');
	const pages = () => nodes().find((n) => 'rowsPerPageOptions' in n.props)!;
	act(pages(), 'onPageChange', null, 1);
	expect([tags().length, boxes()[0].props.checked, pages().props.count]).toEqual([5, false, 20]);
	await press('Seleccionar Todo');
	expect(counted()).toBe('20 seleccionadas');
	await press('Deseleccionar');
	expect(counted()).toBeUndefined();

	act(pages(), 'onPageChange', null, 1);
	const all = h.caravans;
	h.caravans = all.slice(0, 15);
	expect([rows().length, textOf(tree())]).toEqual([
		0,
		expect.stringContaining('No se encontraron animales con los filtros seleccionados')
	]);
	h.caravans = all;

	toggle('E-16');
	search('e-1');
	tree();
	expect([pages().props.page, counted()]).toEqual([0, '1 seleccionada']);
	act(pages(), 'onRowsPerPageChange', { target: { value: '10' } });
	expect(rows()).toHaveLength(10);
});

const choose = async (id = 1) => {
	await press('Transferir a lote propio…');
	expect(part('Picker').props.open).toBe(true);
	act(
		part('Picker'),
		'onPick',
		(part('Picker').props.batches as { id: number }[]).find((b) => b.id === id)
	);
	await settle();
};

it('sends the marked ones to the own batch chosen, once confirmed', async () => {
	toggle('E-1');
	toggle('E-3');
	await choose();
	expect(part('Picker').props).toMatchObject({ open: false, subtitle: '2 caravanas', selectedId: 1 });
	expect((part('Picker').props.batches as object[]).length).toBe(1);
	expect(confirming()).toBe(true);
	expect(h.post).not.toHaveBeenCalled();
	await press('Confirmar');

	expect(h.post.mock.calls).toEqual([
		['/batches/assign-to-own', { caravan_ids: [1, 3], target_batch_id: 1, entry_date: '2026-12-20' }]
	]);
	expect(alerts()).toEqual([['success', 'Se asignaron 2.']]);
	expect([confirming(), counted(), h.invalidate.mock.calls.length]).toEqual([false, undefined, 5]);

	h.post.mockResolvedValue({ data: {} });
	toggle('E-4');
	await choose();
	await press('Confirmar');
	expect(alerts()).toEqual([['success', 'Se han transferido 1 caravanas con éxito.']]);
});

it('a refusal stays in the confirmation, with the animals still marked', async () => {
	toggle('E-1');
	await choose();
	h.post.mockRejectedValueOnce(refusal('El lote no recibe esa categoría.'));
	await press('Confirmar');
	expect([confirming(), counted(), alerts()]).toEqual([
		true,
		'1 seleccionada',
		[['error', 'El lote no recibe esa categoría.']]
	]);
	h.post.mockRejectedValueOnce(new Error('red'));
	await press('Confirmar');
	expect(alerts()).toEqual([['error', 'No se pudieron asignar las caravanas. Intente de nuevo.']]);
	await press('Cancelar');
	expect([confirming(), alerts()]).toEqual([false, []]);
});

it('a batch created on the way receives them; if it does not, it says the batch exists', async () => {
	toggle('E-1');
	const create = async (created: unknown) => {
		await press('Transferir a lote propio…');
		act(part('Picker'), 'onCreate');
		expect([part('Picker').props.open, part('Create').props.open]).toEqual([false, true]);
		act(part('Create'), 'onSuccess', created);
		act(part('Create'), 'onClose');
		await settle();
		await settle();
	};

	h.post.mockRejectedValueOnce(refusal('No recibe terneros.'));
	await create({ id: 33, name: 'Nuevo' });
	expect([counted(), alerts()]).toEqual([
		'1 seleccionada',
		[['error', 'El lote se creó, pero las caravanas no se asignaron: No recibe terneros.']]
	]);
	h.post.mockRejectedValueOnce(new Error('red'));
	await create({ id: 33, name: 'Nuevo' });
	expect(alerts()[0][1]).toBe(
		'El lote se creó, pero las caravanas no se asignaron: No se pudieron asignar las caravanas. Intente de nuevo.'
	);

	h.post.mockResolvedValue({ data: {} });
	await create({ id: 34, name: 'Otro' });
	expect(h.post.mock.lastCall).toEqual([
		'/batches/assign-to-own',
		{ caravan_ids: [1], target_batch_id: 34, entry_date: '2026-12-20' }
	]);
	expect(alerts()).toEqual([['success', 'Se han transferido 1 caravanas con éxito al lote "Otro".']]);

	h.post.mockClear();
	act(part('Create'), 'onSuccess', { id: 35 });
	await settle();
	expect(h.post).not.toHaveBeenCalled();
});
