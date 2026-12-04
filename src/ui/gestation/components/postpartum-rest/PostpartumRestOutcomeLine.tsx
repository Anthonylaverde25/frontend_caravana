import React from 'react';
import { Typography } from '@mui/material';
import type { PostpartumRestGroup, PostpartumRestOutcome } from '@/features/gestation/hooks/useServiceOrders';

const groupText = (group: PostpartumRestGroup) => {
	if (group.diagnosed === 0) {
		return `sin tacto todavía (${group.cows} ${group.cows === 1 ? 'vaca' : 'vacas'})`;
	}

	const rate = group.pregnancy_rate !== null ? ` (${Math.round(group.pregnancy_rate)} %)` : '';
	return `${group.pregnant} de ${group.diagnosed} tactadas preñadas${rate}`;
};

/**
 * The tacto of the cows that entered without their rest after calving next to the rested ones.
 * Only a reading of the result: nothing in the batch is split or marked.
 */
export const PostpartumRestOutcomeLine: React.FC<{ outcome: PostpartumRestOutcome }> = ({ outcome }) => {
	const notes = [
		outcome.small_sample ? 'Pocas vacas tactadas en algún grupo: la diferencia todavía no es confiable.' : null,
		outcome.without_previous_calving > 0
			? `${outcome.without_previous_calving} sin parto anterior (vaquillonas) quedan fuera.`
			: null
	].filter(Boolean);

	return (
		<Typography
			variant="caption"
			color="text.secondary"
			component="div"
		>
			Descanso posparto ({outcome.rest_days} días): con el descanso cumplido {groupText(outcome.rested)} · sin
			completarlo {groupText(outcome.not_rested)}.{notes.length > 0 && ` ${notes.join(' ')}`}
		</Typography>
	);
};

export default PostpartumRestOutcomeLine;
