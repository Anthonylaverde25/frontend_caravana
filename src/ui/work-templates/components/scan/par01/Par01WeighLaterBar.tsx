import React from 'react';
import WeighLaterBar from '@/ui/milestone-weighings/components/WeighLaterBar';
import type { Par01PagesState } from '../../../hooks/usePar01Pages';
import type { Par01BirthOrderState } from '../../../hooks/usePar01BirthOrder';
import { par01RowStatus } from './par01RowStatus';

interface Par01WeighLaterBarProps {
	state: Par01PagesState;
	order: Par01BirthOrderState;
}

/**
 * Above the PAR-01 review: the live calves read without weight, the one click that marks them
 * «Se pesa después», and the optional weighing problem. Only the rows this load registers count.
 */
export const Par01WeighLaterBar: React.FC<Par01WeighLaterBarProps> = ({ state, order }) => {
	const blank = state.rows.filter((row) => {
		const status = par01RowStatus(row, order.animalOf(row.caravana_madre));

		return status.kind === 'new' && status.mark.outcome === 'LIVE' && row.peso.trim() === '';
	});
	const missing = blank.filter((row) => row.no_pesado === '');
	const weighLater = blank.length - missing.length;

	return (
		<WeighLaterBar
			milestone="BIRTH"
			missing={missing.length}
			weighLater={weighLater}
			onMarkMissing={() => missing.forEach((row) => state.updateRow(row.id, 'no_pesado', 'X'))}
			incident={weighLater > 0 ? state.weighingIncident : null}
			onIncidentChange={state.setWeighingIncident}
		/>
	);
};

export default Par01WeighLaterBar;
