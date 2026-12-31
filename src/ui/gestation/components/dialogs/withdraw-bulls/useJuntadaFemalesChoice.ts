import { missingAnswersNotice } from '@/core/service-orders/domain/rules/missingAnswers';
import { useEffect, useState } from 'react';
import {
	FemalesAfterService,
	useFemalesOutReview,
	useServiceOrderJuntada
} from '@/features/gestation/hooks/useServiceOrderJuntada';
import { usePlaceDecisions } from '@/ui/gestation/components/service-place/usePlaceDecisions';

/**
 * Ending a service in a juntada: whether the order's females still in the paddock leave it the same
 * day (and to which paddock) or stay with the other order's bulls. The paddock they leave to may have
 * the bulls of a third one: that is asked too. Nothing is preselected.
 */
export function useJuntadaFemalesChoice(open: boolean, orderId: number | undefined, date: string) {
	const { data: juntada } = useServiceOrderJuntada(orderId, open);
	const [choice, setChoice] = useState<FemalesAfterService | null>(null);
	const [paddockId, setPaddockId] = useState<number | ''>('');
	const decisions = usePlaceDecisions();
	const leavesTo = open && choice === 'MOVE_OUT' && paddockId !== '' ? paddockId : null;
	const review = useFemalesOutReview(orderId, leavesTo, date, decisions.forReview);
	const reading = leavesTo === null ? null : (review.data ?? null);

	useEffect(() => {
		if (open) {
			setChoice(null);
			setPaddockId('');
			decisions.reset();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, orderId]);

	const required = juntada?.requires_choice ?? false;
	const missingChoice = required && choice === null;
	const missingPaddock = required && choice === 'MOVE_OUT' && paddockId === '';

	return {
		juntada,
		required,
		choice,
		setChoice,
		paddockId,
		setPaddockId: (id: number) => {
			setPaddockId(id);
			decisions.reset();
		},
		decisions,
		reading,
		/** What the paddock they go to still asks, on the confirm click; null when nothing is missing. */
		checkPlace: (): string | null => {
			if (leavesTo !== null && review.isFetching) return 'Esperá a que termine la revisión del potrero.';

			const asked = reading?.missing ?? {};
			decisions.setErrors(asked);
			return missingAnswersNotice(asked);
		},
		missing: missingChoice || missingPaddock,
		missingChoice,
		missingPaddock,
		payload: required
			? {
					femalesAfterService: choice,
					femalesPaddockId: choice === 'MOVE_OUT' && paddockId !== '' ? paddockId : null,
					placeDecisions: decisions.payload(reading?.groups ?? [])
				}
			: {}
	};
}

export type JuntadaFemalesChoice = ReturnType<typeof useJuntadaFemalesChoice>;
