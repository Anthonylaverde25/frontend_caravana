import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CloseServiceOrderDiagnosisPayload } from '../../domain/entities/Closing';
import { ClosingRejectedError, PendingDiagnosesError } from '../../domain/errors/ClosingErrors';
import { ApiServiceOrderClosingRepository } from './ApiServiceOrderClosingRepository';

const { post } = vi.hoisted(() => ({ post: vi.fn() }));

vi.mock('@/utils/axios', () => ({ default: { post } }));

const repository = new ApiServiceOrderClosingRepository();
const closing = { closing_date: '2026-11-20' } as CloseServiceOrderDiagnosisPayload;
const refusedWith = (data: unknown) => {
	post.mockRejectedValue({ response: { data } });

	return repository.close(9, closing).catch((error: unknown) => error);
};

describe('ApiServiceOrderClosingRepository', () => {
	beforeEach(() => {
		post.mockReset();
	});

	it('asks what is missing and closes', async () => {
		post.mockResolvedValueOnce({ data: { data: 'questions' } }).mockResolvedValueOnce({ data: 'closed' });

		await expect(repository.questionsOf(9, '2026-11-20', [])).resolves.toBe('questions');
		await expect(repository.close(9, closing)).resolves.toBe('closed');
		expect(post.mock.calls).toEqual([
			['/service-orders/9/closing-preview', { closing_date: '2026-11-20', diagnoses: [] }],
			['/service-orders/9/close-diagnosis', closing]
		]);
	});

	it('tells the females still pending', async () => {
		const error = await refusedWith({ code: 'PENDING_DIAGNOSES', message: 'Falta 1', pending_female_ids: [2] });

		expect(error).toBeInstanceOf(PendingDiagnosesError);
		expect(error).toMatchObject({ femaleIds: [2], message: 'Falta 1' });
	});

	it('tells a business rule from a field error', async () => {
		const fieldErrors = { 'breeding_steps.5.rest': ['Elegí'] };

		expect(await refusedWith({ code: 'X', message: 'Regla' })).toMatchObject({
			message: 'Regla',
			isBusinessRule: true
		});
		expect(await refusedWith({ message: 'Revisá', errors: fieldErrors })).toMatchObject({
			isBusinessRule: false,
			fieldErrors
		});
	});

	it('has a message when the server did not answer', async () => {
		post.mockRejectedValue(new Error('Network Error'));

		const error = await repository.close(9, closing).catch((reason: unknown) => reason);

		expect(error).toBeInstanceOf(ClosingRejectedError);
		expect(error).toMatchObject({ message: 'No se pudo cerrar la orden.', isBusinessRule: false });
	});
});
