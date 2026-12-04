import React from 'react';
import { Chip } from '@mui/material';
import type { MilestoneWeighingStage } from '@/features/milestone-weighings/types';
import { STAGE_COLORS, STAGE_LABELS } from './milestoneWeighingFormat';

/** Where a pending weight stands in the company's scale. */
export const MilestoneStageChip: React.FC<{
	stage: MilestoneWeighingStage;
}> = ({ stage }) => (
	<Chip
		size="small"
		label={STAGE_LABELS[stage]}
		color={STAGE_COLORS[stage]}
		variant={stage === 'ON_TIME' ? 'outlined' : 'filled'}
		sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }}
	/>
);

export default MilestoneStageChip;
