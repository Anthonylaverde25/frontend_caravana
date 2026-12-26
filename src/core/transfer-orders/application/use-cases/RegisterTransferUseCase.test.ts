import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RegisterTransferPayload } from '../../domain/entities/TransferOrder';
import { MotherCalfSeparationError, TransferRejectedError } from '../../domain/errors/TransferErrors';
import { RegisterTransferUseCase } from './RegisterTransferUseCase';

const register = vi.fn();
const askWeaning = vi.fn();
const onRegistered = vi.fn();

/** One animal to a batch of each activity: three movements. */
const run = () =>
	new RegisterTransferUseCase({ register, createAll: vi.fn() }).execute({
		transfer: {
			sourceBatchId: 5,
			activities: [1, 2, 3].map((activityId) => ({
				activityId,
				batches: [{ batchId: activityId, batchName: '' }]
			})),
			animals: [1, 2, 3].map((id) => ({
				caravanId: id,
				categoryId: 1,
				subcategoryId: null,
				target: null,
				destination: { batchId: id, activityId: id }
			}))
		},
		facts: { movementDate: '2026-12-26', employeeId: null },
		askWeaning,
		onRegistered
	});
const written = async ({ destination_activity_id }: RegisterTransferPayload) => ({
	order: { id: destination_activity_id * 100 },
	warnings: []
});

beforeEach(() => {
	vi.resetAllMocks();
	register.mockImplementation(written);
});

it('writes every movement and answers their orders', async () => {
	await expect(run()).resolves.toEqual([100, 200, 300]);
	expect(onRegistered).toHaveBeenCalledTimes(3);
	expect(askWeaning).not.toHaveBeenCalled();
});

it('stops at the one that fails: the one before stands and the next is not sent', async () => {
	const refused = new TransferRejectedError('El lote está cerrado.');
	register.mockImplementationOnce(written).mockRejectedValueOnce(refused);

	await expect(run()).rejects.toBe(refused);
	expect(register).toHaveBeenCalledTimes(2);
	expect(onRegistered).toHaveBeenCalledOnce();
	expect(askWeaning).not.toHaveBeenCalled();
});

describe('a movement that parts a mother from her calf', () => {
	const separation = new MotherCalfSeparationError('Separa a AR1 y su cría AR9.');

	it('goes on with the answer, only for that movement', async () => {
		register.mockRejectedValueOnce(separation);
		askWeaning.mockResolvedValueOnce('EARLY');

		await expect(run()).resolves.toEqual([100, 200, 300]);
		expect(askWeaning).toHaveBeenCalledExactlyOnceWith('Separa a AR1 y su cría AR9.');
		expect(register.mock.calls.map(([, weaningType]) => weaningType)).toEqual([
			undefined,
			'EARLY',
			undefined,
			undefined
		]);
	});

	it('is not written without an answer', async () => {
		register.mockRejectedValueOnce(separation);
		askWeaning.mockResolvedValueOnce(null);

		await expect(run()).rejects.toBe(separation);
		expect(register).toHaveBeenCalledOnce();
	});
});
