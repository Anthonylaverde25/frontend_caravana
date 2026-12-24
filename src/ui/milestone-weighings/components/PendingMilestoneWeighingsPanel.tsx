import React, { useState } from 'react';
import { Alert, Button } from '@mui/material';
import { usePendingMilestoneWeighings } from '@/features/milestone-weighings/hooks/useMilestoneWeighings';
import type { MilestoneWeighingStage, PendingMilestoneFilter } from '@/features/milestone-weighings/types';
import MilestoneWeightsDialog from './MilestoneWeightsDialog';
import { STAGE_LABELS, formatDay, weightLabel } from './milestoneWeighingFormat';

const ALERT_STAGES: MilestoneWeighingStage[] = ['CRITICAL', 'LAST_WARNING'];

/**
 * The calves of an order (or of the company) still to weigh: how many, how they stand in the scale,
 * until when, and the way to load their weight. Nothing to show once every one is weighed.
 */
export const PendingMilestoneWeighingsPanel: React.FC<{ filter: PendingMilestoneFilter }> = ({ filter }) => {
	const { data } = usePendingMilestoneWeighings(filter);
	const [open, setOpen] = useState(false);
	const calves = data?.calves ?? [];

	if (calves.length === 0) {
		return null;
	}

	const first = calves.reduce((soonest, c) => (c.weigh_by < soonest.weigh_by ? c : soonest), calves[0]);
	const urgent = calves.filter((c) => ALERT_STAGES.includes(c.stage)).length;
	const label = weightLabel(first.milestone);
	const stages = Object.entries(
		calves.reduce<Record<string, number>>((acc, c) => ({ ...acc, [c.stage]: (acc[c.stage] ?? 0) + 1 }), {})
	)
		.map(([stage, count]) => `${count} ${STAGE_LABELS[stage as MilestoneWeighingStage].toLowerCase()}`)
		.join(' · ');

	return (
		<>
			<Alert
				severity={urgent > 0 ? 'error' : 'warning'}
				sx={{ fontSize: 'support', py: 0.5, alignItems: 'center' }}
				action={
					<Button
						size="small"
						onClick={() => setOpen(true)}
						sx={{ fontWeight: 600, textTransform: 'none' }}
					>
						Cargar pesos
					</Button>
				}
			>
				{calves.length} {calves.length === 1 ? 'cría se pesa' : 'crías se pesan'} después ({stages}):{' '}
				{calves.length > 1 ? 'la primera cuenta' : 'cuenta'} como {label} si se pesa hasta el{' '}
				{formatDay(first.weigh_by)}; después queda como pesada de control.
			</Alert>
			<MilestoneWeightsDialog
				open={open}
				calves={calves}
				onClose={() => setOpen(false)}
			/>
		</>
	);
};

export default PendingMilestoneWeighingsPanel;
