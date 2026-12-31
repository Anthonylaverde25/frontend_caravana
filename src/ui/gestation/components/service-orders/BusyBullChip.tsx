import React from 'react';
import { Chip, Stack, Tooltip, Typography } from '@mui/material';
import { busyBullReason } from '@/core/service-orders/domain/rules/bullAvailability';
import { formatShortDay } from '@/core/service-orders/domain/rules/orderSheetDates';
import type { BusyBull } from '@/features/gestation/hooks/useServiceOrderIssuance';

const chipSx = { height: 20, fontSize: 'min', fontWeight: 600 };

interface BusyBullChipProps {
	busy: BusyBull;
	/** Planning only warns: the bull has to be free on the day the order starts. */
	planning?: boolean;
}

/** Free today, but in another service or batch on the day chosen: until when, so another day can be picked. */
function BusyThatDay({ busy }: { busy: BusyBull }) {
	const day = busy.free_from?.day;

	return (
		<Tooltip title={busyBullReason(busy)}>
			<Stack
				alignItems="center"
				spacing={0.25}
				sx={{ width: 'fit-content', mx: 'auto' }}
			>
				<Chip
					label={busy.free_from?.inOrder ? `OCUPADO · ${busy.order_code}` : 'EN OTRO LOTE'}
					size="small"
					sx={{ ...chipSx, bgcolor: 'action.selected', color: 'text.secondary' }}
				/>
				{day && (
					<Typography sx={{ fontSize: 'min', color: 'text.secondary', whiteSpace: 'nowrap' }}>
						{`hasta el ${formatShortDay(day)}`}
					</Typography>
				)}
			</Stack>
		</Tooltip>
	);
}

/** A bull that another order holds: shown where he would be picked, so nobody learns it on the last click. */
export const BusyBullChip: React.FC<BusyBullChipProps> = ({ busy, planning = false }) =>
	busy.free_from ? (
		<BusyThatDay busy={busy} />
	) : busy.left_alone ? (
		<Tooltip
			title={`El servicio de ${busy.order_code} terminó y quedó solo en ${busy.paddock_name ?? 'su potrero'}. Si lo elegís, esta orden lo toma ese día y ${busy.order_code} queda con la torada retirada.`}
		>
			<Chip
				label={`SOLO · ${busy.order_code}`}
				size="small"
				color="warning"
				variant="outlined"
				sx={chipSx}
			/>
		</Tooltip>
	) : (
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
