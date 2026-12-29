import { useState } from 'react';
import type { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import type { MovePlaceTarget } from '@/features/paddocks/hooks/useMovePlaceReview';
import { useMovePlaceStep } from './useMovePlaceStep';
import { missingBullAnswer } from './bulls/missingBullAnswer';
import { useMoveAnswers } from './bulls/useMoveAnswers';
import { useLoneBullsFollowUp } from './useLoneBullsFollowUp';

interface GroupMoveReviewOptions {
	target: MovePlaceTarget;
	date: string;
	/** False while the dialog has no target to review. */
	enabled: boolean;
	/** Called when an answer changes: what was missing may no longer be. */
	onAnswer: () => void;
}

/**
 * The review step of several batches that go together to one paddock (a rotation, or loose batches
 * brought in): what the move does and the answers the bulls in it ask for.
 */
export function useGroupMoveReview({ target, date, enabled, onAnswer }: GroupMoveReviewOptions) {
	const [preview, setPreview] = useState<PaddockMove[] | null>(null);
	const bulls = useMoveAnswers(onAnswer);
	const lone = useLoneBullsFollowUp();

	const place = useMovePlaceStep({
		target,
		date,
		answers: bulls.answers,
		enabled: enabled && preview !== null,
		onAnswer
	});

	const reset = () => {
		setPreview(null);
		bulls.reset();
		lone.reset();
	};

	/** Checked on the confirm click: the first thing still missing, or null. */
	const validate = (): string | null =>
		missingBullAnswer(preview ?? [], place.bulls, bulls) ?? lone.missing(preview) ?? place.validate();

	const answers = () => ({ placeDecisions: place.payload(), answers: bulls.answers });

	return {
		preview,
		setPreview,
		bulls,
		place,
		lone,
		setLoneAnswer: (answer: boolean) => {
			lone.setAnswer(answer);
			onAnswer();
		},
		reset,
		validate,
		answers
	};
}

export type GroupMoveReview = ReturnType<typeof useGroupMoveReview>;
