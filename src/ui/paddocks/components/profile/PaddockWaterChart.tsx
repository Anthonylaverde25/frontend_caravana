import { Box, Tooltip, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { waterTendencyLabel } from '@/core/paddocks/domain/rules/paddockWaterloggingRules';
import { usePaddockWaterloggings } from '@/features/paddocks/hooks/usePaddockWaterloggings';
import { usePaddockWaterTable } from '@/features/paddocks/hooks/usePaddockWaterTable';
import HerdBatchSection, { HerdBatchSectionAction } from '@/ui/herd/components/detail/summary/HerdBatchSection';
import { WATER_COLOR, WATER_COLOR_DARK } from '../waterlogging/waterColor';
import { waterChart } from './waterChartModel';

/** With more points than these, only the last one is written; the rest are told on hover. */
const MAX_LABELS = 6;
const MAX_FLOOD_LABELS = 3;
const AXIS_WIDTH = 66;
const smallSx = { fontSize: '0.75rem', color: 'text.secondary', whiteSpace: 'nowrap' } as const;

interface PaddockWaterChartProps {
	paddock: PaddockOccupancy;
	onShowHistory: () => void;
}

/** «Napa y anegamiento»: how the water came up to the ground over the last year; nothing without a measure. */
export default function PaddockWaterChart({ paddock, onShowHistory }: PaddockWaterChartProps) {
	const { data: readings = [] } = usePaddockWaterTable(paddock.id);
	const { data: waterloggings = [] } = usePaddockWaterloggings(paddock.id);
	const color = useTheme().palette.mode === 'dark' ? WATER_COLOR_DARK : WATER_COLOR;
	const chart = waterChart(readings, waterloggings, todayIso());
	const told = waterTendencyLabel(paddock);

	if (!chart) {
		return told ? (
			<Typography sx={{ px: { xs: 2.5, md: 3.5 }, py: 2, fontSize: '0.875rem', color: 'text.secondary' }}>
				{told}
			</Typography>
		) : null;
	}

	const { period, months, depths, points, floods } = chart;

	return (
		<HerdBatchSection
			title={`${floods.length > 0 ? 'Napa y anegamiento' : 'Napa'}, ${period}`}
			actions={
				<HerdBatchSectionAction
					label="Ver historial"
					icon={null}
					onClick={onShowHistory}
				/>
			}
		>
			<Box sx={{ display: 'flex', pt: 1 }}>
				<Box sx={{ position: 'relative', width: AXIS_WIDTH, flexShrink: 0 }}>
					{[{ top: 0, label: 'Superficie' }, ...depths].map(({ top, label }) => (
						<Box
							key={label}
							sx={{
								...smallSx,
								position: 'absolute',
								right: 10,
								top: `${(top / 100) * 230}px`,
								transform: 'translateY(-50%)'
							}}
						>
							{label}
						</Box>
					))}
				</Box>
				<Box sx={{ flex: 1, minWidth: 0 }}>
					<Box
						sx={{
							position: 'relative',
							height: 230,
							borderTop: '2px solid #7A6A4F',
							borderBottom: 1,
							borderBottomColor: 'divider'
						}}
					>
						{floods.map((flood) => (
							<Tooltip
								key={flood.id}
								title={`${flood.title} (${flood.detail})`}
							>
								<Box
									tabIndex={0}
									aria-label={flood.title}
									sx={{
										position: 'absolute',
										top: 0,
										bottom: 0,
										left: `${flood.left}%`,
										width: `${flood.width}%`,
										bgcolor: alpha(color, 0.2)
									}}
								/>
							</Tooltip>
						))}
						{depths.map(({ top, label }) => (
							<Box
								key={label}
								sx={{
									position: 'absolute',
									left: 0,
									right: 0,
									top: `${top}%`,
									borderTop: 1,
									borderColor: 'divider'
								}}
							/>
						))}
						{floods.length <= MAX_FLOOD_LABELS &&
							floods.map((flood) => {
								const right = flood.left + flood.width;
								const toTheLeft = right > 75;

								return (
									<Box
										key={flood.id}
										aria-hidden
										sx={{
											...smallSx,
											color,
											display: { xs: 'none', sm: 'block' },
											position: 'absolute',
											top: 8,
											textAlign: toTheLeft ? 'right' : 'left',
											...(toTheLeft
												? { right: `calc(${100 - flood.left}% + 10px)` }
												: { left: `calc(${right}% + 10px)` })
										}}
									>
										Anegado
										<br />
										{flood.detail}
									</Box>
								);
							})}
						<Box
							component="svg"
							viewBox="0 0 100 100"
							preserveAspectRatio="none"
							aria-hidden
							sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
						>
							<polyline
								points={points.map(({ left, top }) => `${left},${top}`).join(' ')}
								fill="none"
								stroke={color}
								strokeWidth={2}
								strokeLinejoin="round"
								vectorEffect="non-scaling-stroke"
							/>
						</Box>
						{points.map((point, index) => (
							<Box
								key={point.id}
								sx={{ position: 'absolute', left: `${point.left}%`, top: `${point.top}%` }}
							>
								<Tooltip title={`${point.day}: ${point.value}`}>
									<Box
										tabIndex={0}
										role="img"
										aria-label={`${point.day}: ${point.value}`}
										sx={{
											position: 'absolute',
											width: 24,
											height: 24,
											m: '-12px',
											display: 'grid',
											placeItems: 'center',
											'&::before': {
												content: '""',
												width: 10,
												height: 10,
												borderRadius: '50%',
												bgcolor: color,
												boxShadow: (theme) => `0 0 0 2px ${theme.palette.background.paper}`
											}
										}}
									/>
								</Tooltip>
								{(points.length <= MAX_LABELS || index === points.length - 1) && (
									<Box
										aria-hidden
										sx={{
											position: 'absolute',
											...(point.labelBelow ? { top: 10 } : { bottom: 10 }),
											...(point.left > 92
												? { right: -8 }
												: { left: 0, transform: 'translateX(-50%)' }),
											fontSize: '0.8125rem',
											fontWeight: 600,
											whiteSpace: 'nowrap'
										}}
									>
										{point.value}
									</Box>
								)}
							</Box>
						))}
					</Box>
					<Box sx={{ position: 'relative', height: 26 }}>
						{months.map(({ left, label }) => (
							<Box
								key={left}
								sx={{ ...smallSx, position: 'absolute', left: `${left}%`, top: 6 }}
							>
								{label}
							</Box>
						))}
					</Box>
				</Box>
			</Box>
			{told && <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>{told}</Typography>}
		</HerdBatchSection>
	);
}
