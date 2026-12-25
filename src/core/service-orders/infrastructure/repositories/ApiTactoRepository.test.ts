import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ScreenDiagnosisPayload } from '../../domain/entities/Diagnosis';
import { ApiTactoRepository } from './ApiTactoRepository';

const { post } = vi.hoisted(() => ({ post: vi.fn() }));

vi.mock('@/utils/axios', () => ({ default: { post } }));

const ROUND = '2026-11-20';
const diagnosis = (caravanId: number) => ({ caravan_id: caravanId, is_pregnant: true }) as ScreenDiagnosisPayload;
const refusal = (data: unknown) => ({ response: { data } });
const repository = new ApiTactoRepository();

describe('ApiTactoRepository', () => {
	// Braces on purpose: Vitest runs a function returned by beforeEach as the cleanup.
	beforeEach(() => {
		post.mockReset();
	});

	it('sends each diagnosis with its order and day, and returns the warnings', async () => {
		post.mockResolvedValue({ data: [{ conception_warning: { message: 'Antes del servicio' } }, {}] });

		await expect(repository.recordDiagnoses(9, ROUND, [diagnosis(41), diagnosis(42)])).resolves.toEqual([
			'Antes del servicio'
		]);
		expect(post).toHaveBeenCalledWith('/caravans/bulk-gestation-diagnosis', {
			diagnoses: [41, 42].map((id) => ({
				caravan_id: id,
				is_pregnant: true,
				service_order_id: 9,
				diagnosis_date: ROUND
			}))
		});
	});

	it('sends the females without diagnosis to their order', async () => {
		const females = [{ female_caravan_id: 43, reason: 'NOT_FOUND' as const, notes: null }];

		post.mockResolvedValue({ data: {} });
		await repository.markNotDiagnosed(9, ROUND, females);

		expect(post).toHaveBeenCalledWith('/service-orders/9/not-diagnosed', { round_date: ROUND, females });
	});

	it('gives a validation error to the female in that position', async () => {
		post.mockRejectedValue(
			refusal({ message: 'Datos inválidos', errors: { 'diagnoses.1.is_pregnant': ['Ya tiene parto'] } })
		);

		await expect(repository.recordDiagnoses(9, ROUND, [diagnosis(41), diagnosis(42)])).rejects.toMatchObject({
			reason: 'Datos inválidos',
			byFemale: { 42: 'Ya tiene parto' }
		});
	});

	it('keeps the message of a domain error, without a row', async () => {
		post.mockRejectedValue(refusal({ message: 'AR43 sigue con toros' }));

		await expect(repository.markNotDiagnosed(9, ROUND, [])).rejects.toMatchObject({
			reason: 'AR43 sigue con toros',
			byFemale: {}
		});
	});

	it('has no reason when the server did not answer', async () => {
		post.mockRejectedValue(new Error('Network Error'));

		await expect(repository.recordDiagnoses(9, ROUND, [diagnosis(41)])).rejects.toMatchObject({
			reason: null,
			message: 'Error al registrar los diagnósticos.'
		});
	});
});
