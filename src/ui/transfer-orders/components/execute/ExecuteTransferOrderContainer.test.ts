/* Characterization of "Ejecutar orden": what is sent, the weaning question and the refused rows. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	error: vi.fn(),
	setRowErrors: vi.fn(),
	executed: vi.fn(),
	asked: [] as string[],
	answer: null as string | null
}));

vi.mock('react', async (original) => ({
	...(await original<object>()),
	useCallback: (fn: unknown) => fn,
	useMemo: (fn: () => unknown) => fn(),
	useEffect: vi.fn(),
	useState: (initial: unknown) => [initial, h.setRowErrors]
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: h.error, warning: vi.fn() } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/features/activities/hooks/useActivities', () => ({ useActivities: () => ({ data: [] }) }));
vi.mock('@/features/caravans/hooks/useCaravans', () => ({
	useCaravans: () => ({ data: [{ id: 1, identification: 'AR1', batch_id: 5 }] })
}));
vi.mock('./ExecuteTransferOrderDialog', () => ({ default: () => null }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@/ui/weaning-orders/components/separation/SeparationWeaningDialogContent', () => ({ default: () => null }));
vi.mock('@fuse/core/FuseDialog/contexts/FuseDialogContext/useFuseDialogContext', () => ({
	useFuseDialogContext: () => ({
		closeDialog: vi.fn(),
		openDialog: ({ content }: { content: () => { props: unknown } }) => {
			const props = content().props as {
				message: string;
				onConfirm: (type: string) => void;
				onCancel: () => void;
			};
			h.asked.push(props.message);

			if (h.answer) props.onConfirm(h.answer);
			else props.onCancel();
		}
	})
}));
vi.mock('@tanstack/react-query', () => ({
	useQueryClient: () => ({ invalidateQueries: vi.fn() }),
	useMutation: (o: {
		mutationFn: (v: unknown) => Promise<unknown>;
		onSuccess?: (data: unknown, v: unknown) => void;
		onError?: (error: unknown) => void;
	}) => ({
		isPending: false,
		mutateAsync: async (v: unknown) => {
			try {
				const data = await o.mutationFn(v);
				o.onSuccess?.(data, v);
				return data;
			} catch (error) {
				o.onError?.(error);
				throw error;
			}
		}
	})
}));

import ExecuteTransferOrderContainer from './ExecuteTransferOrderContainer';

const run = (body: object) => {
	const element = (
		ExecuteTransferOrderContainer as (props: unknown) => { props: { onConfirm: (b: object) => unknown } }
	)({
		open: true,
		order: { id: 8, source_batch: { id: 5 }, destination_activity: { id: 10 } },
		onClose: vi.fn(),
		onExecuted: h.executed
	});

	return element.props.onConfirm(body);
};
const refusal = (data: unknown) => ({ response: { status: 422, data } });
const separation = refusal({ code: 'MOTHER_CALF_SEPARATION', message: 'Separa a AR1 y su cría AR9.' });
const body = { movement_date: '2026-12-26' };

beforeEach(() => {
	vi.resetAllMocks();
	h.asked = [];
	h.answer = null;
});

it('asks the kind of weaning and executes the same order with it', async () => {
	h.answer = 'EARLY';
	h.post.mockRejectedValueOnce(separation).mockResolvedValueOnce({ data: { data: {} } });

	await run(body);

	expect(h.asked).toEqual(['Separa a AR1 y su cría AR9.']);
	expect(h.post.mock.calls).toEqual([
		['/transfer-orders/8/execute', body],
		['/transfer-orders/8/execute', { ...body, weaning_type: 'EARLY' }]
	]);
	expect(h.executed).toHaveBeenCalledOnce();
	expect(h.error).not.toHaveBeenCalled();
});

it('leaves the order as it was when the question is cancelled', async () => {
	h.post.mockRejectedValueOnce(separation);

	await run(body);

	expect(h.post).toHaveBeenCalledOnce();
	expect(h.executed).not.toHaveBeenCalled();
	expect(h.error).not.toHaveBeenCalled();
});

it('marks the refused rows, also after the answer', async () => {
	h.answer = 'EARLY';
	h.post
		.mockRejectedValueOnce(separation)
		.mockRejectedValueOnce(
			refusal({ row_errors: [{ row_index: 0, caravana: 'AR1', errors: [{ message: 'está muerta' }] }] })
		);

	await run(body);

	expect(h.setRowErrors).toHaveBeenLastCalledWith({ 1: 'está muerta' });
	expect(h.error).toHaveBeenCalledWith('está muerta');
	expect(h.executed).not.toHaveBeenCalled();
});
