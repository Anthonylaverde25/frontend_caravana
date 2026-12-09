import { useState } from 'react';
import { usePlaceRefilledBatches } from '@/features/paddocks/hooks/useMoveBatchToPaddock';
import { chosenPaddocks, DestinationPaddockChoices } from './DestinationPaddockField';

/**
 * The paddock chosen for each empty destination batch of a movement (P7): kept while the
 * confirmation is open, written once the animals moved, on the day of the movement.
 */
export function useDestinationPaddocks() {
	const [choices, setChoices] = useState<DestinationPaddockChoices>({});
	const place = usePlaceRefilledBatches();

	return {
		choices,
		setChoices,
		reset: () => setChoices({}),
		placeOn: (date: string) => place(chosenPaddocks(choices), date)
	};
}
