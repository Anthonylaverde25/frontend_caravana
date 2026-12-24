import React from 'react';
import { Alert, Stack } from '@mui/material';
import { usePendingMilestoneWeighings } from '@/features/milestone-weighings/hooks/useMilestoneWeighings';
import PendingMilestoneWeighingsPanel from './PendingMilestoneWeighingsPanel';

/**
 * "Por pesar" in /gestation/births: every calf of the company born or weaned without weight and
 * still in time, one block per milestone, each with its "Cargar pesos".
 */
export const PendingWeighingsTab: React.FC = () => {
	const { data, isLoading } = usePendingMilestoneWeighings();

	if (!isLoading && (data?.calves.length ?? 0) === 0) {
		return (
			<Alert
				severity="success"
				sx={{ fontSize: 'support', py: 0.5 }}
			>
				No hay crías por pesar: todo peso al nacer y de destete está cargado.
			</Alert>
		);
	}

	return (
		<Stack spacing={1.5}>
			<PendingMilestoneWeighingsPanel filter={{ milestone: 'BIRTH' }} />
			<PendingMilestoneWeighingsPanel filter={{ milestone: 'WEANING' }} />
		</Stack>
	);
};

export default PendingWeighingsTab;
