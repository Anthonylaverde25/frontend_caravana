import { useEffect, useState } from 'react';
import { FemalesAfterService, useServiceOrderJuntada } from '@/features/gestation/hooks/useServiceOrderJuntada';

/**
 * Ending a service in a juntada: whether the order's females still in the paddock leave it the same
 * day (and to which paddock) or stay with the other order's bulls. Nothing is preselected.
 */
export function useJuntadaFemalesChoice(open: boolean, orderId: number | undefined) {
	const { data: juntada } = useServiceOrderJuntada(orderId, open);
	const [choice, setChoice] = useState<FemalesAfterService | null>(null);
	const [paddockId, setPaddockId] = useState<number | ''>('');

	useEffect(() => {
		if (open) {
			setChoice(null);
			setPaddockId('');
		}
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
		setPaddockId,
		missing: missingChoice || missingPaddock,
		missingChoice,
		missingPaddock,
		payload: required
			? { femalesAfterService: choice, femalesPaddockId: choice === 'MOVE_OUT' && paddockId !== '' ? paddockId : null }
			: {}
	};
}

export type JuntadaFemalesChoice = ReturnType<typeof useJuntadaFemalesChoice>;
