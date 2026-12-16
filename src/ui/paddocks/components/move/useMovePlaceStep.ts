import { useEffect, useRef } from 'react';
import type { PlaceDecisionPayload } from '@/features/gestation/hooks/useServiceStartReview';
import { useMovePlaceReview, type MovePlaceTarget } from '@/features/paddocks/hooks/useMovePlaceReview';
import { usePlaceDecisions } from '@/ui/gestation/components/service-place/usePlaceDecisions';

interface MovePlaceStepOptions {
	target: MovePlaceTarget;
	date: string;
	bullsStay?: boolean;
	/** Two services in the target paddock: the one chosen for a batch without bulls. */
	joinOrderId?: number | null;
	/** Read only while the move's confirmation is on screen. */
	enabled: boolean;
	/** Called when the user changes an answer: what was missing may no longer be. */
	onAnswer?: () => void;
}

/**
 * The place review inside «Cambiar de potrero», «Rotar» and «Traer lotes»: the same questions as the
 * start of a service, for the batches that meet the bulls in this move.
 */
export function useMovePlaceStep({ target, date, bullsStay, joinOrderId, enabled, onAnswer }: MovePlaceStepOptions) {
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
		bullsStay,
		decisions: decisions.forReview,
		joinOrderId,
		enabled
	});
	const reading = query.data ?? null;

	/** Checked on the confirm click: the first thing still missing, or null. */
	const validate = (): string | null => {
		if (query.isLoading || query.isFetching) return 'Esperá a que termine la revisión del lugar.';

		const missing = reading?.missing ?? {};
		decisions.setErrors(missing);
		return Object.values(missing)[0] ?? null;
	};

	const payload = (): PlaceDecisionPayload[] => decisions.payload(reading?.groups ?? []);

	return {
		reading,
		hasQuestions: (reading?.groups ?? []).some((g) => g.severity === 'DECIDE'),
		isLoading: query.isLoading,
		stale: query.isPlaceholderData || query.isFetching,
		decisions,
		validate,
		payload
	};
}

export type MovePlaceStep = ReturnType<typeof useMovePlaceStep>;
