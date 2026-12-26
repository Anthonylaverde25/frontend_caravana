import { beforeEach, expect, it, vi } from 'vitest';

const post = vi.hoisted(() => vi.fn());
vi.mock('@/utils/axios', () => ({ default: { post } }));

import type { RegisterTransferPayload } from '../../domain/entities/TransferOrder';
import { MotherCalfSeparationError, TransferRejectedError } from '../../domain/errors/TransferErrors';
import { ApiTransferOrderRepository } from './ApiTransferOrderRepository';

const movement = { animals: [{ caravan_id: 41 }, { caravan_id: 42 }] } as RegisterTransferPayload;
const refused = (data?: unknown) => post.mockRejectedValueOnce({ response: { status: 422, data } });
const register = () => new ApiTransferOrderRepository().register(movement);

beforeEach(() => vi.resetAllMocks());

it('sends the kind of weaning only when there is one', async () => {
	post.mockResolvedValue({ data: {} });
	const repository = new ApiTransferOrderRepository();

	await repository.register(movement);
	await repository.register(movement, 'EARLY');

	expect(post.mock.calls.map(([, body]) => body)).toEqual([movement, { ...movement, weaning_type: 'EARLY' }]);
});

it('tells a separation apart from any other refusal', async () => {
	refused({ code: 'MOTHER_CALF_SEPARATION', errors: { weaning_type: ['Separa a AR1.'] } });

	const error = await register().catch((e: unknown) => e);

	expect(error).toBeInstanceOf(MotherCalfSeparationError);
	expect(error).toMatchObject({ message: 'Separa a AR1.' });
});

it('names the animals by tag or by their place in what was sent', async () => {
	refused({ errors: { 'animals.1.teeth': ['Dentición inválida.'], movement_date: ['Fecha inválida.'] } });
	await expect(register()).rejects.toMatchObject({ byTag: {}, byCaravan: { 42: ['Dentición inválida.'] } });

	refused({ row_errors: [{ row_index: 0, caravana: 'AR1', errors: [{ message: 'está muerta' }] }] });
	await expect(register()).rejects.toMatchObject({ reason: 'AR1: está muerta', byTag: { AR1: ['está muerta'] } });
});

it('has no reason when the server did not answer', async () => {
	post.mockRejectedValueOnce(new Error('Network Error'));

	const error = await register().catch((e: unknown) => e);

	expect(error).toBeInstanceOf(TransferRejectedError);
	expect(error).toMatchObject({ reason: null });
});
