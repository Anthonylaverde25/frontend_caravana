/* Characterization of "Cargar DTE": a new document, or the paper of head that moved without it. */
import { beforeEach, expect, it, vi } from 'vitest';
import type { EntryOrderDte } from '@/features/entry-orders/types';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	put: vi.fn(),
	success: vi.fn(),
	error: vi.fn(),
	close: vi.fn(),
	invalidate: vi.fn(),
	order: {
		id: 3,
		code: 'OI-3',
		undeclared_head_count: 5,
		categories: [],
		breeds: [],
		destinations: [],
		provider: {},
		farm: {}
	}
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(h.invalidate));
vi.mock('react-router', () => ({ useNavigate: vi.fn(), useLocation: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: h.success, error: h.error, warning: vi.fn() } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post, put: h.put } }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('./DteEntryForm', () => ({ default: 'DteForm' }));
vi.mock('../DiscardChangesDialog', () => ({ default: 'Discard' }));
vi.mock('../entryOrderFormat', () => ({
	breedsOf: () => '',
	destinationOf: () => '',
	originOf: () => '',
	troopOf: () => ''
}));
vi.mock('@/features/entry-orders/hooks/useEntryOrders', () => ({
	ENTRY_ORDERS_KEY: 'entry-orders',
	useEntryOrder: () => ({ data: h.order, isLoading: false })
}));

import { nodesOf, render, settle, unmount } from '@/utils/testing/hookHarness';
import type { DteDraft } from './useDteDraft';
import LoadDteDialog from './LoadDteDialog';

const draw = (withoutDocument: EntryOrderDte | null = null) => {
	const nodes = nodesOf(render(() => LoadDteDialog({ orderId: 3, withoutDocument, onClose: h.close })));

	return {
		draft: nodes.find((n) => n.type === 'DteForm')?.props.draft as DteDraft,
		load: nodes.filter((n) => typeof n.props?.onClick === 'function').at(-1)?.props.onClick as () => void
	};
};
const send = async (withoutDocument: EntryOrderDte | null = null) => {
	draw(withoutDocument).load();
	await settle();

	return draw(withoutDocument).draft;
};
const payload = { dte_number: 'D-1', dte_date: '2026-12-20', head_count: 5, observations: null };

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	vi.useFakeTimers({ toFake: ['Date'] });
	vi.setSystemTime(new Date('2026-12-20T15:00:00Z'));
	const answer = { data: { order: { code: 'OI-3', pending_dte_count: 1 }, warnings: [] } };
	h.post.mockResolvedValue(answer);
	h.put.mockResolvedValue(answer);
	draw();
});

it('loads the document of the head nothing declares yet', async () => {
	expect((await send()).headerErrors.map((e) => e.field)).toEqual(['dte_number']);
	draw().draft.setDteNumber('D-1');

	await send();

	expect(h.post.mock.calls).toEqual([['/entry-orders/3/dtes', payload]]);
	expect(h.success.mock.calls).toEqual([['DTE D-1 cargado: 5 cabezas en tránsito. Falta DTE para 1 cabeza.']]);
	expect(h.close).toHaveBeenCalledOnce();
});

it('writes the paper of head that moved without it', async () => {
	const without = { id: 8, head_count: 2 } as EntryOrderDte;
	draw(without);
	draw(without).draft.setDteNumber('D-1');

	await send(without);

	expect(h.put.mock.calls).toEqual([['/entry-orders/3/dtes/8/document', { ...payload, head_count: 2 }]]);
	expect(h.success.mock.calls).toEqual([['DTE D-1 cargado en la orden OI-3.']]);
});

it('marks the fields a refusal names', async () => {
	const header = { field: 'dte_number', code: 'DUP', message: 'Repetido' };
	h.post.mockRejectedValueOnce({
		response: { data: { header_errors: [header], errors: { head_count: ['Muchas'] } } }
	});
	h.post.mockRejectedValueOnce(new Error('sin red'));
	draw().draft.setDteNumber('D-1');

	expect((await send()).headerErrors).toEqual([header, { field: 'head_count', code: 'INVALID', message: 'Muchas' }]);
	expect((await send()).headerErrors).toEqual([]);
	expect(h.error.mock.calls).toEqual([['Muchas'], ['No se pudo cargar el DTE']]);
	expect(h.close).not.toHaveBeenCalled();
});
