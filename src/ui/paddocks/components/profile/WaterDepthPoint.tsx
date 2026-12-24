import { Box, Tooltip } from '@mui/material';
import type { WaterChartPoint } from './waterChartModel';

interface WaterDepthPointProps {
	point: WaterChartPoint;
	color: string;
	/** Too close to the right side to centre its label. */
	nearEdge: boolean;
}

/** One reading of the water table: its dot, and its depth when it is worth writing. */
export default function WaterDepthPoint({ point, color, nearEdge }: WaterDepthPointProps) {
	const size = point.isLast ? 12 : 9;
	const told = `${point.day}: ${point.value}`;

	return (
		<Box sx={{ position: 'absolute', left: `${point.left}%`, top: `${point.top}%` }}>
			<Tooltip title={told}>
				<Box
					tabIndex={0}
					role="img"
					aria-label={told}
					sx={{
						position: 'absolute',
						width: 24,
						height: 24,
						m: '-12px',
						display: 'grid',
						placeItems: 'center',
						'&::before': {
							content: '""',
							width: size,
							height: size,
							borderRadius: '50%',
							bgcolor: color,
							boxShadow: (theme) => `0 0 0 2px ${theme.palette.background.paper}`
						}
					}}
				/>
			</Tooltip>
			{point.label && (
				<Box
					aria-hidden
					sx={{
						position: 'absolute',
						...(point.label === 'below' ? { top: 10 } : { bottom: 10 }),
						transform: `translateX(${nearEdge ? '-78%' : point.left < 5 ? '-10%' : '-50%'})`,
						textAlign: 'center',
						whiteSpace: 'nowrap',
						lineHeight: '16px',
						pointerEvents: 'none'
					}}
				>
					<Box sx={{ fontSize: '0.8125rem', fontWeight: 600 }}>{point.value}</Box>
				</Box>
			)}
		</Box>
	);
}
