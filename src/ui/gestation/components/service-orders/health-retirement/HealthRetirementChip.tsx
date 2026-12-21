import { Chip, Tooltip } from '@mui/material';
import type { BullRetiredForHealth } from '@/features/gestation/hooks/useServiceOrderIssuance';
import { formatRetiredOn, retirementReason } from './healthRetirementText';

/** A bull that left his last service for health: still offered, with why he left. */
export default function HealthRetirementChip({ bull }: { bull: BullRetiredForHealth }) {
	return (
		<Tooltip title={`Salió de ${bull.order_code} el ${formatRetiredOn(bull.retired_on)}. Al elegirlo se pregunta si ya puede servir.`}>
			<Chip
				label={`SALIÓ POR ${retirementReason(bull).toUpperCase()}`}
				size="small"
				color="warning"
				variant="outlined"
				sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800 }}
			/>
		</Tooltip>
	);
}
