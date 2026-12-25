import { describe, expect, it, vi } from 'vitest';
import type { DiagnosisFemale } from '../../domain/entities/Diagnosis';
import { TactoIncompleteError, TactoRejectedError } from '../../domain/errors/TactoErrors';
import { type DiagnosisEntryState, type DiagnosisEntryValue, EMPTY_ENTRY } from '../../domain/rules/diagnosisEntry';
import { RegisterTactoRoundUseCase } from './RegisterTactoRoundUseCase';

const ROUND = '2026-11-20';

/** A female whose bulls left before the round. */
const female = (id: number, extra: Partial<DiagnosisFemale> = {}) =>
	({
		female_caravan_id: id,
		identification: `AR${id}`,
		reproductive_status: 'UNCHECKED',
		exposed_until: '2026-10-01',
		diagnosed_at: null,
		...extra
	}) as DiagnosisFemale;

const stated = (value: Partial<DiagnosisEntryValue>): DiagnosisEntryValue => ({ ...EMPTY_ENTRY, ...value });

function setup(entries: DiagnosisEntryState, females = [female(1), female(2), female(3)]) {
	const repository = {
		recordDiagnoses: vi.fn().mockResolvedValue([]),
		markNotDiagnosed: vi.fn().mockResolvedValue(undefined)
	};
	const run = () =>
		new RegisterTactoRoundUseCase(repository).execute({ orderId: 9, roundDate: ROUND, females, entries });

	return { repository, run };
}

describe('RegisterTactoRoundUseCase', () => {
	it('records the diagnosed females apart from the ones without diagnosis', async () => {
		const { repository, run } = setup({
			1: stated({ result: 'PREGNANT', gestation_months: 3 }),
			2: stated({ result: 'NOT_DIAGNOSED', not_diagnosed_reason: 'NOT_FOUND' })
		});

		repository.recordDiagnoses.mockResolvedValue(['AR1: antes del servicio']);

		await expect(run()).resolves.toEqual({ registered: 2, warnings: ['AR1: antes del servicio'] });
		expect(repository.recordDiagnoses).toHaveBeenCalledWith(9, ROUND, [
			expect.objectContaining({ caravan_id: 1, is_pregnant: true, gestation_months: 3 })
		]);
		expect(repository.markNotDiagnosed).toHaveBeenCalledWith(9, ROUND, [
			{ female_caravan_id: 2, reason: 'NOT_FOUND', notes: null }
		]);
	});

	it('makes only the request it needs', async () => {
		const { repository, run } = setup({ 1: stated({ result: 'EMPTY' }) });

		await run();

		expect(repository.recordDiagnoses).toHaveBeenCalledOnce();
		expect(repository.markNotDiagnosed).not.toHaveBeenCalled();
	});

	it('sends nothing without a result', async () => {
		const { repository, run } = setup({});

		await expect(run()).rejects.toThrow('Marcá el resultado de al menos un vientre.');
		expect(repository.recordDiagnoses).not.toHaveBeenCalled();
	});

	it('sends nothing while an empty still with the bulls has no batch to leave to', async () => {
		const { repository, run } = setup({ 1: stated({ result: 'EMPTY' }) }, [female(1, { exposed_until: null })]);
		const error = await run().catch((reason: unknown) => reason);

		expect(error).toBeInstanceOf(TactoIncompleteError);
		expect((error as TactoIncompleteError).byFemale).toEqual({ 1: 'Con toros en el lote: elegí a qué lote sale' });
		expect(repository.recordDiagnoses).not.toHaveBeenCalled();
	});

	it('gives a refusal that names a caravan to her row', async () => {
		const { repository, run } = setup({ 2: stated({ result: 'PREGNANT' }) });

		repository.recordDiagnoses.mockRejectedValue(new TactoRejectedError('AR2 ya tiene parto'));

		await expect(run()).rejects.toMatchObject({ byFemale: { 2: 'AR2 ya tiene parto' } });
		expect(repository.markNotDiagnosed).not.toHaveBeenCalled();
	});
});
