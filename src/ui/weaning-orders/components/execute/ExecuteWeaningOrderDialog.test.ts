/* Characterization of "Ejecutar orden": what it sends and how it shows a refusal. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ post: vi.fn(), success: vi.fn(), error: vi.fn(), close: vi.fn() }));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(() => undefined));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { success: h.success, error: h.error, warning: vi.fn() } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeEmployeeId: 3 }) }));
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
	Typography: 'Typography'
}));
vi.mock('@fuse/core/FuseSvgIcon', () => ({ default: 'Icon' }));
vi.mock('./ExecuteWeaningRollTable', () => ({ default: 'Roll' }));
vi.mock('./ExecuteWeaningOrderHeader', () => ({ default: 'Header', executionBlocker: () => null }));
vi.mock('@/ui/milestone-weighings/components/WeighLaterBar', () => ({ default: 'Bar' }));

import { render, settle, unmount } from '@/utils/testing/hookHarness';
import { ExecuteWeaningOrderDialog } from './ExecuteWeaningOrderDialog';

interface Node {
	type: unknown;
	props: Record<string, unknown> & { children?: unknown };
}

const nodes = (node: unknown): Node[] => {
	if (Array.isArray(node)) return node.flatMap(nodes);

	if (!node || typeof node !== 'object') return [];

	return [node as Node, ...nodes((node as Node).props?.children)];
};
const order = {
	id: 9,
	code: 'DS-9',
	category_mode: 'KEEP',
	weaning_type: 'EARLY',
	assignee: null,
	destinations: [],
	animals: [
		{ caravan_id: 1, status: 'PENDING' },
		{ caravan_id: 2, status: 'WEANED' }
	]
};
const draw = () =>
	nodes(render(() => (ExecuteWeaningOrderDialog as (props: object) => unknown)({ order, onClose: h.close })));
const confirm = async () => {
	draw();
	const button = draw().find((n) => n.type === 'Button' && n.props.variant === 'contained');
	(button?.props.onClick as () => void)();
	await settle();
};

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
});

it('executes the pending calves of the order', async () => {
	h.post.mockResolvedValueOnce({
		data: { data: { weaning_order: { code: 'DS-9', status: 'EXECUTED', weaned_now: 1 } } }
	});

	await confirm();

	expect(h.post.mock.calls).toEqual([
		[
			'/weaning-orders/9/execute',
			expect.objectContaining({
				completed_by_employee_id: 3,
				animals: [expect.objectContaining({ caravan_id: 1, weight: null, not_weighed: false })]
			})
		]
	]);
	expect(h.success.mock.calls).toEqual([['Orden DS-9 ejecutada: 1 crías destetadas']]);
	expect(h.close).toHaveBeenCalledOnce();
});

it('marks the refused calves on the roll', async () => {
	h.post.mockRejectedValueOnce({
		response: {
			data: { row_errors: [{ caravana: 'dst-06', errors: [{ code: 'X', message: "'DST-06': falta el peso." }] }] }
		}
	});

	await confirm();

	expect(draw().find((n) => n.type === 'Roll')?.props.errorsByTag).toEqual({
		'DST-06': ["'DST-06': falta el peso."]
	});
	expect(draw().filter((n) => n.type === 'Alert')).toEqual([]);
	expect(h.close).not.toHaveBeenCalled();
});

it('says in the window any other refusal', async () => {
	h.post.mockRejectedValueOnce({ response: { data: { message: 'La orden está anulada.' } } });

	await confirm();

	expect(draw().find((n) => n.type === 'Alert')?.props.children).toBe('La orden está anulada.');
	expect(h.error).not.toHaveBeenCalled();
});
