import React from 'react';
import { Chip, Tooltip } from '@mui/material';
import type { BusyBull } from '@/features/gestation/hooks/useServiceOrderIssuance';

const chipSx = { height: 20, fontSize: '0.65rem', fontWeight: 800 };

interface BusyBullChipProps {
	busy: BusyBull;
	/** Planning only warns: the bull has to be free on the day the order starts. */
	planning?: boolean;
}

/** A bull serving in another active order: shown where he would be picked, so nobody learns it on the last click. */
export const BusyBullChip: React.FC<BusyBullChipProps> = ({ busy, planning = false }) => (
	<Tooltip
		title={
			planning
				? `Hoy está sirviendo en ${busy.order_code}. Se puede planificar, pero tiene que quedar libre antes de iniciar.`
				: `Está sirviendo en ${busy.order_code}. Retiralo de esa orden (o cerrala) para usarlo en otra.`
		}
	>
		<Chip
			label={`SIRVIENDO · ${busy.order_code}`}
			size="small"
			color={planning ? 'warning' : 'default'}
			variant={planning ? 'outlined' : 'filled'}
			sx={planning ? chipSx : { ...chipSx, bgcolor: 'action.selected', color: 'text.secondary' }}
		/>
	</Tooltip>
);

export default BusyBullChip;
