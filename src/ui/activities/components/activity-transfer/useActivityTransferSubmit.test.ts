/* Characterization of the transfer sheet: asserted at the HTTP, toast and weaning question edges. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
	post: vi.fn(),
	success: vi.fn(),
	error: vi.fn(),
	warning: vi.fn(),
	invalidate: vi.fn(),
	done: vi.fn(),
	rejected: vi.fn(),
	asked: [] as string[],
	answer: null as string | null
}));

vi.mock('react', async (original) => ({
	...(await original<object>()),
	useCallback: (fn: unknown) => fn,
	useState: (initial: unknown) => [initial, vi.fn()]
}));
vi.mock('sonner', () => ({ toast: { success: h.success, error: h.error, warning: h.warning } }));
vi.mock('@/contexts/CompanyContext', () => ({ useCompany: () => ({ activeCompanyId: 1 }) }));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@/ui/exit-orders/components/exitOrderFormat', () => ({ localToday: () => '2026-12-26' }));
vi.mock('@/ui/weaning-orders/components/separation/SeparationWeaningDialogContent', () => ({ default: () => null }));
vi.mock('@fuse/core/FuseDialog/contexts/FuseDialogContext/useFuseDialogContext', () => ({
	useFuseDialogContext: () => ({
		closeDialog: vi.fn(),
		openDialog: ({ content }: { content: () => { props: Record<string, never> } }) => {
			const props = content().props as unknown as {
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
	useQueryClient: () => ({ invalidateQueries: h.invalidate }),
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

import { useActivityTransferSubmit } from './useActivityTransferSubmit';

const animal = (id: number, categoryId: number | null = 1, subcategoryId: number | null = null) => ({
	id,
	tag: `AR${id}`,
	categoryId,
	subcategoryId
});
const batch = (batchId: number, activityId: number) => ({
	batchId,
	batchName: `Lote ${batchId}`,
	activityId,
	activityName: '',
	activityColor: '',
	isNew: false
});
const activity = (activityId: number, ...batchIds: number[]) => ({
	activityId,
	activityName: '',
	activityColor: '',
	head: 0,
	batches: batchIds.map((id) => ({ ref: batch(id, activityId), count: 1 }))
});
const destination = (id: number) => ({
	key: `batch-${id}`,
	label: `Lote ${id}`,
	target_batch_id: id,
	new_batch_name: null,
	new_batch_type_id: null,
	is_confined: null
});

/** Three animals: 1 and 2 to batches of activity 10, 3 to one of activity 20. Only 2 changes category. */
const sheet = (extra = {}) =>
	// eslint-disable-next-line react-hooks/rules-of-hooks -- React is mocked: the hook is a plain function
	useActivityTransferSubmit({
		sourceBatchId: 5,
		moving: [animal(1), animal(2), animal(3, 1, 4)],
		assignments: { 1: batch(30, 10), 2: batch(31, 10), 3: batch(40, 20) },
		activities: [activity(10, 30, 31), activity(20, 40)],
		targets: { 1: '1:', 2: '2:7', 3: '1:4' },
		atChute: false,
		employeeId: 77,
		onDone: h.done,
		...extra
	} as never);

const FIRST = {
	source_batch_id: 5,
	destination_activity_id: 10,
	destination_mode: 'per_animal',
	movement_date: '2026-12-26',
	destinations: [destination(30), destination(31)],
	employee_id: 77
};
const SECOND = {
	...FIRST,
	destination_activity_id: 20,
	destination_mode: 'single',
	destinations: [destination(40)]
};
const registered = (id: number, warnings: unknown[] = []) => ({
	data: { order: { id, code: `TR-${id}`, moved_head_count: 2 }, warnings }
});
const refusal = (data: unknown) => ({ response: { status: 422, data } });
const separation = refusal({
	code: 'MOTHER_CALF_SEPARATION',
	message: 'general',
	errors: { weaning_type: ['Este movimiento separa a AR1 y su cría AR9.'] }
});
const extras = () => ({
	facts: { movementDate: '2026-12-20', employeeId: null, responsable: ' Juan ', observations: ' ' },
	fieldsOf: (id: number) => (id === 1 ? { current_weight: 210 } : {}),
	onRejected: h.rejected
});

beforeEach(() => {
	vi.resetAllMocks();
	h.asked = [];
	h.answer = null;
});

describe('Transferir', () => {
	it('registers one order per activity, with the category only of the animal that changes', async () => {
		h.post.mockResolvedValueOnce(registered(1)).mockResolvedValueOnce(registered(2, [{ message: 'ojo' }]));

		await sheet().transferNow();

		expect(h.post.mock.calls).toEqual([
			[
				'/transfer-orders/register',
				{
					...FIRST,
					completed_by_employee_id: 77,
					animals: [
						{ caravan_id: 1, destination_key: 'batch-30' },
						{ caravan_id: 2, destination_key: 'batch-31', category_id: 2, subcategory_id: 7 }
					]
				}
			],
			[
				'/transfer-orders/register',
				{
					...SECOND,
					completed_by_employee_id: 77,
					animals: [{ caravan_id: 3, destination_key: 'batch-40' }]
				}
			]
		]);
		expect(h.success.mock.calls).toEqual([
			['Transferencia TR-1 registrada: 2 animales movidos'],
			['Transferencia TR-2 registrada: 2 animales movidos']
		]);
		expect(h.warning).toHaveBeenCalledWith('ojo', { duration: 10000 });
		expect(h.done).toHaveBeenCalledWith([1, 2]);
	});

	it('stops at the order that fails: the one before stands, the next is not sent', async () => {
		h.post
			.mockResolvedValueOnce(registered(1))
			.mockRejectedValueOnce(refusal({ message: 'El lote está cerrado.' }));

		await sheet({
			moving: [animal(1), animal(2), animal(3)],
			assignments: { 1: batch(30, 10), 2: batch(40, 20), 3: batch(50, 30) },
			activities: [activity(10, 30), activity(20, 40), activity(30, 50)],
			targets: {}
		}).transferNow();

		expect(h.post).toHaveBeenCalledTimes(2);
		expect(h.success).toHaveBeenCalledOnce();
		expect(h.error).toHaveBeenCalledWith('El lote está cerrado.');
		expect(h.done).not.toHaveBeenCalled();
		expect(h.asked).toEqual([]);
	});

	it.each([
		[
			'a row',
			{ row_errors: [{ row_index: 0, caravana: 'AR1', errors: [{ message: 'está muerta' }] }] },
			'AR1: está muerta'
		],
		['a field', { message: 'x', errors: { movement_date: ['Fecha inválida.'] } }, 'Fecha inválida.'],
		['nothing', undefined, 'No se pudo registrar la transferencia']
	])('says what the server refused when it names %s', async (_what, body, message) => {
		h.post.mockRejectedValueOnce(refusal(body));

		await sheet().transferNow();

		expect(h.error).toHaveBeenCalledWith(message);
	});
});

describe('Registrar', () => {
	it('sends the facts and the chute data', async () => {
		h.post.mockResolvedValueOnce(registered(1)).mockResolvedValueOnce(registered(2));

		await sheet().registerNow(extras() as never);

		expect(h.post.mock.calls[0][1]).toEqual({
			...FIRST,
			movement_date: '2026-12-20',
			employee_id: null,
			completed_by_employee_id: null,
			responsable: 'Juan',
			observations: null,
			animals: [
				{ caravan_id: 1, destination_key: 'batch-30', current_weight: 210 },
				{ caravan_id: 2, destination_key: 'batch-31', category_id: 2, subcategory_id: 7 }
			]
		});
	});

	it('takes what the server refused to the rows', async () => {
		h.post.mockRejectedValueOnce(refusal({ errors: { 'animals.1.teeth': ['Dentición inválida.'] } }));

		await sheet().registerNow(extras() as never);

		expect(h.rejected).toHaveBeenCalledWith(expect.objectContaining({ byCaravan: { 2: ['Dentición inválida.'] } }));
		expect(h.error).toHaveBeenCalledWith('Dentición inválida.');
	});
});

describe('a movement that parts a mother from her calf', () => {
	it('asks the kind of weaning and sends the same order with it', async () => {
		h.answer = 'EARLY';
		h.post
			.mockRejectedValueOnce(separation)
			.mockResolvedValueOnce(registered(1))
			.mockResolvedValueOnce(registered(2));

		await sheet().transferNow();

		expect(h.asked).toEqual(['Este movimiento separa a AR1 y su cría AR9.']);
		expect(h.post.mock.calls[1][1]).toEqual({ ...h.post.mock.calls[0][1], weaning_type: 'EARLY' });
		expect(h.post.mock.calls[2][1]).not.toHaveProperty('weaning_type');
		expect(h.error).not.toHaveBeenCalled();
		expect(h.done).toHaveBeenCalledWith([1, 2]);
	});

	it('sends nothing else, and says no error, when the question is cancelled', async () => {
		h.post.mockRejectedValueOnce(separation);

		await sheet().transferNow();

		expect(h.post).toHaveBeenCalledOnce();
		expect(h.error).not.toHaveBeenCalled();
		expect(h.done).not.toHaveBeenCalled();
	});

	it('says what failed after the answer', async () => {
		h.answer = 'EARLY';
		h.post.mockRejectedValueOnce(separation).mockRejectedValueOnce(refusal({ message: 'No se pudo.' }));

		await sheet().transferNow();

		expect(h.error).toHaveBeenCalledWith('No se pudo.');
		expect(h.asked).toHaveLength(1);
		expect(h.done).not.toHaveBeenCalled();
	});
});

describe('Emitir orden', () => {
	it.each([
		['declares the category when one changes', {}, 'DECLARED', { target_category_id: 2, target_subcategory_id: 7 }],
		['leaves it for the chute', { atChute: true }, 'AT_CHUTE', {}]
	])('sends every order together and %s', async (_what, extra, mode, category) => {
		h.post.mockResolvedValueOnce({ data: { orders: [{ code: 'TR-1' }, { code: 'TR-2' }] } });

		await sheet(extra).issueOrders();

		expect(h.post.mock.calls).toEqual([
			[
				'/transfer-orders/batch',
				{
					orders: [
						{
							...FIRST,
							animals: [
								{ caravan_id: 1, destination_key: 'batch-30' },
								{ caravan_id: 2, destination_key: 'batch-31', ...category }
							],
							category_mode: mode,
							issue: true
						},
						{
							...SECOND,
							animals: [{ caravan_id: 3, destination_key: 'batch-40' }],
							...(mode === 'AT_CHUTE' ? { category_mode: mode } : {}),
							issue: true
						}
					]
				}
			]
		]);
		expect(h.success).toHaveBeenCalledWith('2 órdenes emitidas: TR-1, TR-2');
		expect(h.done).toHaveBeenCalledWith([]);
	});

	it('says why none was issued', async () => {
		h.post.mockRejectedValueOnce(refusal(undefined));

		await sheet().issueOrders();

		expect(h.error).toHaveBeenCalledWith('No se pudieron emitir las órdenes');
		expect(h.done).not.toHaveBeenCalled();
	});
});

it('counts the animals that change category', () => {
	expect(sheet().categoryChanges).toBe(1);
	expect(sheet({ atChute: true }).categoryChanges).toBe(0);
});
