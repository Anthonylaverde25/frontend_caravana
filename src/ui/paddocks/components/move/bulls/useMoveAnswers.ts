import { useState } from 'react';
import {
	NO_MOVE_ANSWERS,
	type BullsOnMove,
	type MoveAnswers,
	type ServiceStartAnswer
} from '@/core/paddocks/domain/entities/BullsOnMove';
import { missingAnswersNotice } from '@/core/service-orders/domain/rules/missingAnswers';

/**
 * What the user says about the bulls of a move, shared by every screen that moves batches. What is
 * missing is told by the server and shown on its question on the confirm click.
 */
export function useMoveAnswers(onAnswer: () => void) {
	const [answers, setAnswers] = useState<MoveAnswers>(NO_MOVE_ANSWERS);
	const [errors, setErrors] = useState<Record<string, string>>({});

	const change = (patch: (prev: MoveAnswers) => Partial<MoveAnswers>) => {
		setAnswers((prev) => ({ ...prev, ...patch(prev) }));
		setErrors({});
		onAnswer();
	};

	const reset = () => {
		setAnswers(NO_MOVE_ANSWERS);
		setErrors({});
	};

	/** Checked on the confirm click: the first question still open, or null. */
	const validate = (bulls: BullsOnMove | null): string | null => {
		const missing = bulls?.missing ?? {};
		setErrors(missing);
		return missingAnswersNotice(missing);
	};

	return {
		answers,
		errors,
		reset,
		validate,
		setBullIdsGoing: (ids: number[]) => change(() => ({ bullIdsGoing: ids })),
		setServiceStart: (batchId: number, patch: Partial<ServiceStartAnswer>) =>
			change((prev) => ({
				serviceStarts: {
					...prev.serviceStarts,
					[batchId]: { starts: true, ...prev.serviceStarts[batchId], ...patch }
				}
			})),
		setMoreBulls: (orderId: number, coming: boolean) =>
			change((prev) => ({ moreBulls: { ...prev.moreBulls, [orderId]: coming } })),
		setJoinOrderId: (joinOrderId: number | null) => change(() => ({ joinOrderId })),
		setSameDayTogether: (sameDayTogether: boolean) => change(() => ({ sameDayTogether }))
	};
}

export type MoveAnswersState = ReturnType<typeof useMoveAnswers>;
