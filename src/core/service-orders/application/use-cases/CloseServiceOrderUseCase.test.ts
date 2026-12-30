import { describe, expect, it, vi } from 'vitest';
import type { BreedingQuestion } from '@/core/batches/domain/breedingStep';
import { EMPTY_DRAFT } from '@/core/batches/domain/rules/breedingAnswers';
import type { ConceptionQuestion } from '../../domain/entities/Closing';
import { ClosingIncompleteError } from '../../domain/errors/ClosingErrors';
import { type ServiceClosing, projectClosing } from '../../domain/rules/closing';
import { CloseServiceOrderUseCase } from './CloseServiceOrderUseCase';

const DAY = '2026-11-20';

const complete: ServiceClosing = {
	entries: {},
	decisions: {
		closingDate: DAY,
		observations: '',
		emptiesTargets: {},
		bullAction: null,
		bullDestinationBatchId: null,
		scheduledMovementDate: DAY,
		remainingAction: null,
		remainingTargetBatchId: null,
		completedByEmployeeId: null
	},
	lastTacto: null,
	needsBullDecision: false,
	bullsApart: false,
	projection: projectClosing([], {}, DAY, []),
	conception: { questions: [], answers: {} },
	breeding: { questions: [], drafts: {} },
	notInseminated: []
};
const conceptionQuestion = { key: 'a', females: [{ caravan_id: 1 }] } as ConceptionQuestion;
const breedingQuestion = { batch_id: 5, females: [{ caravan_id: 1 }], targets: [] } as unknown as BreedingQuestion;

function setup(closing: Partial<ServiceClosing>) {
	const repository = { questionsOf: vi.fn(), close: vi.fn().mockResolvedValue({ message: 'ok' }) };
	const run = () => new CloseServiceOrderUseCase(repository).execute(9, { ...complete, ...closing });

	return { repository, run };
}

describe('CloseServiceOrderUseCase', () => {
	it('does not close before the last tacto', async () => {
		const { repository, run } = setup({ lastTacto: '2026-11-25' });

		await expect(run()).rejects.toThrow('no puede ser anterior al último tacto');
		expect(repository.close).not.toHaveBeenCalled();
	});

	it.each<[string, Partial<ServiceClosing>, string]>([
		[
			'when they got pregnant',
			{ conception: { questions: [conceptionQuestion], answers: {} } },
			'Falta decir cuándo se preñaron.'
		],
		['what happens to the bulls', { needsBullDecision: true }, 'Indicá qué pasa con los toros.'],
		[
			'how they become Cría',
			{ breeding: { questions: [breedingQuestion], drafts: {} } },
			'Falta decir cómo pasan a Cría.'
		]
	])('does not close without %s', async (_what, closing, message) => {
		const { repository, run } = setup(closing);

		await expect(run()).rejects.toThrow(new ClosingIncompleteError(message));
		expect(repository.close).not.toHaveBeenCalled();
	});

	it('closes with every answer in one request', async () => {
		const { repository, run } = setup({
			conception: { questions: [conceptionQuestion], answers: { 1: 'BEFORE', 99: 'IN_SERVICE' } },
			breeding: { questions: [breedingQuestion], drafts: { 5: { ...EMPTY_DRAFT, answer: 'LATER' } } }
		});

		await expect(run()).resolves.toEqual({ message: 'ok' });
		expect(repository.close).toHaveBeenCalledOnce();
		expect(repository.close).toHaveBeenCalledWith(
			9,
			expect.objectContaining({
				closing_date: DAY,
				conception_origins: [{ female_caravan_id: 1, origin: 'BEFORE' }],
				breeding_steps: [expect.objectContaining({ batch_id: 5, answer: 'LATER' })]
			})
		);
	});
});
