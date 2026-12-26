import { useState } from 'react';
import type { BreedingQuestion } from '@/core/batches/domain/breedingStep';
import {
	type BreedingDraft,
	type BreedingErrors,
	EMPTY_DRAFT,
	breedingPayload,
	breedingProblems
} from '@/core/batches/domain/rules/breedingAnswers';

const KEY = /^breeding_steps\.(\d+)\.(\w+)$/;

/** The answers on how the pregnant females of each Recría batch become Cría. */
export function useBreedingAnswers(questions: BreedingQuestion[]) {
	const [drafts, setDrafts] = useState<Record<number, BreedingDraft>>({});
	const [errors, setErrors] = useState<Record<number, BreedingErrors>>({});

	const draftOf = (batchId: number): BreedingDraft => drafts[batchId] ?? EMPTY_DRAFT;

	const update = (batchId: number, patch: Partial<BreedingDraft>) => {
		setDrafts((prev) => ({
			...prev,
			[batchId]: { ...(prev[batchId] ?? EMPTY_DRAFT), ...patch }
		}));
		setErrors((prev) => ({ ...prev, [batchId]: {} }));
	};

	/** Marks what is missing on each batch; true when there is nothing. */
	const validate = (): boolean => {
		const found = Object.fromEntries(questions.map((q) => [q.batch_id, breedingProblems(q, draftOf(q.batch_id))]));
		setErrors(found);
		return Object.values(found).every((problems) => Object.keys(problems).length === 0);
	};

	/** Paints the API's answer on its batch; false when the error is about something else. */
	const flag = (fieldErrors: Record<string, string[]> | undefined): boolean => {
		const found: Record<number, BreedingErrors> = {};
		Object.entries(fieldErrors ?? {}).forEach(([key, messages]) => {
			const match = KEY.exec(key);

			if (match)
				found[Number(match[1])] = {
					...found[Number(match[1])],
					[match[2]]: messages[0]
				};
		});
		setErrors(found);
		return Object.keys(found).length > 0;
	};

	return {
		questions,
		drafts,
		draftOf,
		errorsOf: (batchId: number): BreedingErrors => errors[batchId] ?? {},
		update,
		validate,
		flag,
		payload: () => questions.map((q) => breedingPayload(q, draftOf(q.batch_id)))
	};
}

export type BreedingAnswersController = ReturnType<typeof useBreedingAnswers>;
