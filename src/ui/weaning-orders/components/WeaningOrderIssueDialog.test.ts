/* Characterization of "Emitir orden" on a draft: the refusal stays in the window, in one sentence. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ post: vi.fn(), success: vi.fn(), error: vi.fn(), close: vi.fn() }));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(() => undefined));
vi.mock('sonner', () => ({ toast: { success: h.success, error: h.error, warning: vi.fn() } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@mui/material', () => ({
	Alert: 'Alert',
	Box: 'Box',
	Button: 'Button',
	CircularProgress: 'CircularProgress',
	Dialog: 'Dialog',
	DialogActions: 'DialogActions',
	DialogContent: 'DialogContent',
	DialogTitle: 'DialogTitle',
	IconButton: 'IconButton',
	Stack: 'Stack',
	Typography: 'Typography'
}));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('@/ui/transfer-orders/components/TransferOrderStatusChip', () => ({ default: 'Chip' }));
vi.mock('./weaningOrderFormat', () => ({ destinationsOf: () => '', sourcesOf: () => '' }));

import { render, settle, unmount } from '@/utils/testing/hookHarness';
import { WeaningOrderIssueDialog } from './WeaningOrderIssueDialog';

interface Node {
	type: unknown;
	props: Record<string, unknown> & { children?: unknown };
}

const nodes = (node: unknown): Node[] => {
	if (Array.isArray(node)) return node.flatMap(nodes);

	if (!node || typeof node !== 'object') return [];

	return [node as Node, ...nodes((node as Node).props?.children)];
};
const draw = () =>
	nodes(
		render(() =>
			(WeaningOrderIssueDialog as (props: object) => unknown)({
				order: { id: 9, code: 'DS-9' },
				onClose: h.close
			})
		)
	);
const confirm = async () => {
	const button = draw().find((n) => n.type === 'Button' && n.props.variant === 'contained');
	(button?.props.onClick as () => void)();
	await settle();
};

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
});

it('issues the draft and closes', async () => {
	h.post.mockResolvedValueOnce({ data: { id: 9, code: 'DS-9' } });

	await confirm();

	expect(h.post.mock.calls.map(([url]) => url)).toEqual(['/weaning-orders/9/issue']);
	expect(h.success.mock.calls).toEqual([['Orden DS-9 emitida']]);
	expect(h.close).toHaveBeenCalledOnce();
});

it('stays open with the whole refusal', async () => {
	h.post.mockRejectedValueOnce({
		response: {
			data: {
				message: 'DST-06 y DST-07 ya no están al pie.',
				row_errors: [{ caravana: 'DST-06', errors: [{ code: 'X', message: 'Ya no está al pie.' }] }]
			}
		}
	});

	await confirm();

	const alerts = draw().filter((n) => n.type === 'Alert' && n.props.severity === 'error');
	expect(alerts.map((n) => n.props.children)).toEqual(['DST-06 y DST-07 ya no están al pie.']);
	expect(h.error.mock.calls).toEqual([['DST-06: Ya no está al pie.']]);
	expect(h.close).not.toHaveBeenCalled();
});
