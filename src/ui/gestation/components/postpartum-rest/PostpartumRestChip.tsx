import React from 'react';
import { Chip, Tooltip } from '@mui/material';
import type { PostpartumRestFemale } from '@/features/gestation/hooks/usePostpartumRest';
import { missingRestDays, notFitInService, postpartumRestLine } from './postpartumRestText';

/** The state of a female that enters a service without her rest after calving; the detail on hover. */
export const PostpartumRestChip: React.FC<{ female: PostpartumRestFemale }> = ({ female }) => {
	const notFit = notFitInService(female);

	return (
		<Tooltip
			arrow
			title={postpartumRestLine(female)}
		>
			<Chip
				size="small"
				label={notFit ? 'No completa el descanso' : `Faltan ${missingRestDays(female)} d de descanso`}
				color={notFit ? 'error' : 'warning'}
				variant="outlined"
				sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700 }}
			/>
		</Tooltip>
	);
};

export default PostpartumRestChip;
