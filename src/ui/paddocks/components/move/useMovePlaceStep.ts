import { useEffect, useRef } from 'react';
import { missingAnswersNotice } from '@/core/service-orders/domain/rules/missingAnswers';
import type { MoveAnswers } from '@/core/paddocks/domain/entities/BullsOnMove';
import type { PlaceDecisionPayload } from '@/features/gestation/hooks/useServiceStartReview';
import { useMovePlaceReview, type MovePlaceTarget } from '@/features/paddocks/hooks/useMovePlaceReview';
import { usePlaceDecisions } from '@/ui/gestation/components/service-place/usePlaceDecisions';

interface MovePlaceStepOptions {
	target: MovePlaceTarget;
	date: string;
	/** What was said about the bulls so far. */
	answers: MoveAnswers;
	/** Read only while the move's confirmation is on screen. */
	enabled: boolean;
	/** Called when the user changes an answer: what was missing may no longer be. */
	onAnswer?: () => void;
}

/**
 * The place review inside «Cambiar de potrero», «Rotar» and «Traer lotes»: the same questions as the
 * start of a service, for the batches that meet the bulls in this move.
 */
export function useMovePlaceStep({ target, date, answers, enabled, onAnswer }: MovePlaceStepOptions) {
	const decisions = usePlaceDecisions();
	const { reset, drafts } = decisions;

	// A new confirmation starts with nothing answered.
	useEffect(() => {
		if (!enabled) reset();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [enabled]);

	const onAnswerRef = useRef(onAnswer);
	onAnswerRef.current = onAnswer;
	useEffect(() => {
		onAnswerRef.current?.();
	}, [drafts]);

	const query = useMovePlaceReview({
		target,
		date,
		answers,
		decisions: decisions.forReview,
		enabled
	});
	const reading = query.data?.place ?? null;

	/** Checked on the confirm click: the first thing still missing, or null. */
	const validate = (): string | null => {
		if (query.isLoading || query.isFetching) return 'Esperá a que termine la revisión del lugar.';

		const missing = reading?.missing ?? {};
		decisions.setErrors(missing);
		return missingAnswersNotice(missing);
	};

	const payload = (): PlaceDecisionPayload[] => decisions.payload(reading?.groups ?? []);

	return {
		reading,
		/** The bulls where the batches leave from; null when there are none. */
		bulls: query.data?.bulls ?? null,
		/** Entire males of no order left with females by the move; a warning, never a question. */
		crossing: query.data?.crossing ?? null,
		/** Entire males of no order that end up with a service: what they do there is asked. */
		arriving: query.data?.arriving ?? null,
		hasQuestions: (reading?.groups ?? []).some((g) => g.severity === 'DECIDE'),
		isLoading: query.isLoading,
		stale: query.isPlaceholderData || query.isFetching,
		decisions,
		validate,
		payload
	};
}

export type MovePlaceStep = ReturnType<typeof useMovePlaceStep>;
