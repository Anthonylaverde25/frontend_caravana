/* Characterization of what "Registrar recepción" of a scanned ING-03 sends, and what a refusal says. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	issues: vi.fn(),
	live: {
		payload: { method: 'SHEET', animals: [], received_head_count: null, missing_head_count: 0 },
		counts: { received: 0, error: 0 },
		rows: new Map(),
		headerErrors: [],
		headerWarnings: [],
		sentRowIds: ['r1'],
		left: 0,
		sheet: null,
		dte: null
	}
}));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => ({
	...(await import('@/utils/testing/hookHarness')).queryHooks(vi.fn()),
	useQuery: () => ({ data: { id: 3, code: 'OI-3', destinations: [], provider: {}, farm: {} }, isLoading: false })
}));
vi.mock('react-router', () => ({ useNavigate: vi.fn(), useLocation: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/ui/entry-orders/components/EntryOrderStatusChip', () => ({ default: 'Status' }));
vi.mock('@/ui/entry-orders/components/reception/MissingHeadPanel', () => ({ default: 'Missing' }));
vi.mock('./Ing03ReviewTable', () => ({ default: 'Review', OUTCOME_CHIP: { received: {}, error: {} } }));
vi.mock('./ScanDestinationStep', () => ({ default: 'Destination', scanDecidesDestination: () => false }));
vi.mock('./ing03Resolution', () => ({ resolveIng03: () => h.live, withServerRowErrors: (live: unknown) => live }));
vi.mock('./ing03Footer', () => ({ ing03FooterOf: () => ({}), ing03FooterProposalOf: () => null }));
vi.mock('./useIng03MissingHead', () => ({ default: () => ({ missing: { count: 0, reason: '' } }) }));

import { nodesOf, render, settle, unmount } from '@/utils/testing/hookHarness';
import ScanIng03Workspace from './ScanIng03Workspace';

const state = {
	pages: [],
	rows: [],
	metadata: { orden_ingreso: 'OI-3', hoja_recepcion: 'H1', fecha_recepcion: '2026-12-20' },
	missingPages: [],
	isIdentifying: false,
	pageError: null
};
const draw = () =>
	nodesOf(
		render(() => ScanIng03Workspace({ state: state as never, onPreviewPage: vi.fn(), onIssuesChange: h.issues }))
	);
const send = async () => {
	const buttons = draw().filter((n) => typeof n.props?.onClick === 'function');
	(buttons.at(-1)?.props.onClick as () => void)();
	await settle();
	draw();

	return draw()
		.filter((n) => n.props?.severity === 'error')
		.map((n) => n.props.children);
};

beforeEach(() => {
	vi.clearAllMocks();
	unmount();
	draw();
});

it('sends the reception the review resolved', async () => {
	h.post.mockResolvedValueOnce({ data: { order: { id: 3, code: 'OI-3', status_label: 'Completa' }, warnings: [] } });

	expect(await send()).toEqual([]);
	expect(h.post.mock.calls).toEqual([['/entry-orders/3/receive', h.live.payload]]);
});

const row = (at: number) => ({ row: at, field: 'caravana', code: 'X', message: `fila ${at}` });
it.each([
	[
		{ header_errors: [{ field: 'f', code: 'X', message: 'cabecera' }], row_errors: [row(0), row(4)] },
		['cabecera', 'fila 0', 'fila 4'],
		2
	],
	[{ message: 'Cerrada' }, ['Cerrada'], 0],
	[{ message: 'm', errors: { 'animals.1.weight': ['mucho'] } }, ['Fila 2: mucho'], 0],
	[undefined, ['No se pudo registrar la recepción'], 0]
])('says every line of a refusal: %j', async (body, lines, issues) => {
	h.post.mockRejectedValueOnce({ response: { data: body } });

	expect(await send()).toEqual(lines);
	// The row already in the review is told there, not in the guide.
	expect(h.issues.mock.calls.at(-1)?.[0]).toHaveLength(issues);
});
