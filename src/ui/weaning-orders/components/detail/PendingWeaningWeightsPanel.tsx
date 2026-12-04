import React, { useState } from 'react';
import { Alert, Button } from '@mui/material';
import { usePendingWeaningWeights } from '@/features/weaning-orders/hooks/usePendingWeaningWeights';
import { formatDate } from '../weaningOrderFormat';
import LateWeaningWeightsDialog from './LateWeaningWeightsDialog';

/**
 * The calves of the order weaned without being weighed and still in time: how many, until when,
 * and the way to load their weaning weight. Nothing to show once every one is weighed.
 */
export const PendingWeaningWeightsPanel: React.FC<{ orderId: number }> = ({ orderId }) => {
	const { data } = usePendingWeaningWeights(orderId);
	const [open, setOpen] = useState(false);
	const calves = data?.calves ?? [];

	if (calves.length === 0) {
		return null;
	}

	const lastDay = calves.reduce((first, c) => (c.weigh_by < first ? c.weigh_by : first), calves[0].weigh_by);

	return (
		<>
			<Alert
				severity="warning"
				sx={{ fontSize: '0.8rem', py: 0.5, alignItems: 'center' }}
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
				{calves.length} {calves.length === 1 ? 'cría se destetó' : 'crías se destetaron'} sin pesar: el peso de
				destete se puede cargar hasta el {formatDate(lastDay)}.
			</Alert>
			<LateWeaningWeightsDialog
				open={open}
				calves={calves}
				days={data?.late_weight_days ?? 30}
				onClose={() => setOpen(false)}
			/>
		</>
	);
};

export default PendingWeaningWeightsPanel;
