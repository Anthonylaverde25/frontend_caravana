/* Characterization of confirming a CACT-01 sheet that parts a mother from her calf. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	setRepair: vi.fn(),
	asked: [] as string[],
	answer: null as string | null
}));

vi.mock('react', async (original) => ({
	...(await original<object>()),
	useCallback: (fn: unknown) => fn,
	useState: (initial: unknown) => [initial, h.setRepair]
}));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: vi.fn() }) }));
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

import { useCact01Submission } from './useCact01Submission';

const text = 'Este movimiento separa a AR1 y su cría AR9.';
const separation = {
	response: {
		status: 422,
		data: { code: 'MOTHER_CALF_SEPARATION', message: text, errors: { weaning_type: [text] } }
	}
};
const metadata = {
	orden_transferencia: '',
	fecha_movimiento: '2026-12-20',
	actividad_origen: '',
	actividad_destino_id: 10,
	actividad_destino: '',
	sistema_manejo: '',
	total_cabezas: '',
	peso_total: '',
	responsable: '',
	observaciones: ''
};
// eslint-disable-next-line react-hooks/rules-of-hooks -- React is mocked: the hook is a plain function
const confirm = () => useCact01Submission().submit(metadata as never, 5, [], [], null);

beforeEach(() => {
	vi.resetAllMocks();
	h.asked = [];
	h.answer = null;
});

it('asks the kind of weaning and confirms the same sheet with it', async () => {
	h.answer = 'TRADITIONAL';
	h.post.mockRejectedValueOnce(separation).mockResolvedValueOnce({ data: { data: { moved: 1 } } });

	await expect(confirm()).resolves.toEqual({ moved: 1 });
	expect(h.asked).toEqual([text]);
	expect(h.post.mock.calls[1]).toEqual([
		'/work-templates/cact-01/process',
		{ ...h.post.mock.calls[0][1], weaning_type: 'TRADITIONAL' }
	]);
});

it('takes the sheet to the repair screen when the question is cancelled', async () => {
	h.post.mockRejectedValueOnce(separation);

	await expect(confirm()).resolves.toBeNull();
	expect(h.post).toHaveBeenCalledOnce();
	expect(h.setRepair).toHaveBeenCalledWith({
		message: text,
		headerErrors: [{ field: 'weaning_type', code: 'INVALID_FIELD', message: text }],
		rowErrorsById: {},
		editedRowIds: new Set()
	});
});

it('lets through a failure that is not a refusal of the sheet', async () => {
	h.post.mockRejectedValueOnce({ message: 'HTTP 500', response: { status: 500 } });

	await expect(confirm()).rejects.toMatchObject({ message: 'HTTP 500', refusal: null });
	expect(h.asked).toEqual([]);
});
