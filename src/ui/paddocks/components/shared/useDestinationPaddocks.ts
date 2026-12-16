import { useState } from 'react';
import { useSnackbar } from 'notistack';
import { usePlaceRefilledBatches, type RefilledBatchProblem } from '@/features/paddocks/hooks/useMoveBatchToPaddock';
import { chosenPaddocks, DestinationPaddockChoices } from './DestinationPaddockField';

/** A batch still out of the paddock chosen for it, and the day it would have entered. */
export interface PendingDestinationPaddock extends RefilledBatchProblem {
	date: string;
}

/**
 * The paddock chosen for each empty destination batch of a movement (P7): kept while the
 * confirmation is open, written once the animals moved, on the day of the movement. When that
 * paddock asks something (it has bulls), the move is left pending: the animals already moved.
 */
export function useDestinationPaddocks() {
	const [choices, setChoices] = useState<DestinationPaddockChoices>({});
	const [pending, setPending] = useState<PendingDestinationPaddock[]>([]);
	const place = usePlaceRefilledBatches();
	const { enqueueSnackbar } = useSnackbar();

	const placeOn = async (date: string) => {
		const problems = await place(chosenPaddocks(choices), date);

		if (problems.length === 0) return;

		enqueueSnackbar('Los animales se registraron, pero falta confirmar el potrero del lote destino.', {
			variant: 'warning'
		});
		setPending(problems.map((problem) => ({ ...problem, date })));
	};

	return {
		choices,
		setChoices,
		reset: () => setChoices({}),
		placeOn,
		/** The first one still to confirm in «Cambiar de potrero». */
		pending: pending[0] ?? null,
		donePending: () => setPending((prev) => prev.slice(1))
	};
}
