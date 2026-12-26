/* Characterization of "Emitir orden" on a draft: the refusal stays in the window. */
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
vi.mock('./birthOrderFormat', () => ({ periodOf: () => '', sourcesOf: () => '' }));

import { nodesOf, render, settle, unmount } from '@/utils/testing/hookHarness';
import { BirthOrderIssueDialog } from './BirthOrderIssueDialog';

const draw = () =>
	nodesOf(
		render(() =>
			(BirthOrderIssueDialog as (props: object) => unknown)({ order: { id: 9, code: 'PA-9' }, onClose: h.close })
		)
	);
const confirm = async () => {
	(draw().find((n) => n.type === 'Button' && n.props.variant === 'contained')?.props.onClick as () => void)();
	await settle();
};
const refusalShown = () =>
	draw()
		.filter((n) => n.type === 'Alert' && n.props.severity === 'error')
		.map((n) => n.props.children);

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
});

it('issues the draft and closes', async () => {
	h.post.mockResolvedValueOnce({ data: { id: 9, code: 'PA-9' } });

	await confirm();

	expect(h.post.mock.calls.map(([url]) => url)).toEqual(['/birth-orders/9/issue']);
	expect(h.success.mock.calls).toEqual([['Orden PA-9 emitida']]);
	expect(h.close).toHaveBeenCalledOnce();
});

it('stays open with what the server said', async () => {
	h.post.mockRejectedValueOnce({
		response: {
			data: { message: 'Dos vientres ya no están preñados.', errors: { animals: ['La V-1 no está preñada.'] } }
		}
	});

	await confirm();

	expect(refusalShown()).toEqual(['Dos vientres ya no están preñados.']);
	expect(h.error.mock.calls).toEqual([['La V-1 no está preñada.']]);
	expect(h.close).not.toHaveBeenCalled();
});

it('shows only the toast when the server does not answer', async () => {
	h.post.mockRejectedValueOnce(new Error('Network Error'));

	await confirm();

	expect(refusalShown()).toEqual([]);
	expect(h.error.mock.calls).toEqual([['No se pudo emitir la orden']]);
});
