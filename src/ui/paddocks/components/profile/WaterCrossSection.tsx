import { Box, Tooltip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useWaterColors } from './useWaterColors';
import WaterDepthPoint from './WaterDepthPoint';
import type { WaterChart, WaterChartFlood } from './waterChartModel';

/** Room over the ground, for the waterlogging and its label. */
const SKY = 52;
const SOIL = 236;
const FULL_FLOOD = 30;
/** The strip of what the paddock was used for. */
const USE = 28;
const USE_GAP = 16;
const MIN_FLOOD = 6;
const smallSx = { position: 'absolute', whiteSpace: 'nowrap', fontSize: '0.75rem', lineHeight: '16px' } as const;

const floodHeight = ({ share }: WaterChartFlood): number =>
	share === null ? FULL_FLOOD / 3 : Math.max(MIN_FLOOD, Math.round(share * FULL_FLOOD));

/** The land cut from the side over time: water standing on the ground above, the water table below. */
export default function WaterCrossSection({ chart, narrow }: { chart: WaterChart; narrow: boolean }) {
	const colors = useWaterColors();
	const { months, depths, line, points, floods, uses, unmeasured } = chart;
	const useTop = SKY + SOIL + USE_GAP;
	const monthsTop = uses.length > 0 ? useTop + USE + 10 : SKY + SOIL + 8;
	const naming = { ...smallSx, left: 0, color: 'text.secondary' } as const;
	const drawn = line.map(({ left, top }) => `${left},${top}`).join(' ');

	return (
		<Box sx={{ display: 'flex' }}>
			<Box sx={{ position: 'relative', flex: '0 0 68px' }}>
				{floods.length > 0 && <Box sx={{ ...naming, top: SKY - 24 }}>Anegado</Box>}
				<Box sx={{ ...naming, top: SKY + 4 }}>Napa</Box>
				{uses.length > 0 && <Box sx={{ ...naming, top: useTop + 6 }}>Uso</Box>}
				{depths.map(({ top, label }) => (
					<Box
						key={label}
						sx={{ ...smallSx, right: 10, top: SKY + (top / 100) * SOIL - 8, color: 'text.secondary' }}
					>
						{label}
					</Box>
				))}
			</Box>
			<Box sx={{ position: 'relative', flex: 1, minWidth: 0, height: monthsTop + 20 }}>
				{floods.map((flood) => {
					const right = flood.left + flood.width;

					return (
						<Box key={flood.id}>
							<Tooltip title={`${flood.title} (${flood.label})`}>
								<Box
									tabIndex={0}
									role="img"
									aria-label={`${flood.title} (${flood.label})`}
									sx={{
										position: 'absolute',
										left: `${flood.left}%`,
										width: `${flood.width}%`,
										top: SKY - floodHeight(flood),
										height: floodHeight(flood),
										bgcolor: colors.water,
										// How much is not known: paler, so its height is not read as hectares.
										opacity: flood.share === null ? 0.5 : 1,
										borderRadius: '3px 3px 0 0'
									}}
								/>
							</Tooltip>
							{flood.hasRoom && (
								<Box
									aria-hidden
									sx={{
										...smallSx,
										...(right > 55 ? { right: `${100 - right}%` } : { left: `${flood.left}%` }),
										top: SKY - floodHeight(flood) - 20,
										color: colors.water,
										fontWeight: 600
									}}
								>
									{flood.shortLabel}
								</Box>
							)}
						</Box>
					);
				})}
				<Box
					sx={{
						position: 'absolute',
						left: 0,
						right: 0,
						top: SKY,
						height: SOIL,
						bgcolor: colors.soil,
						borderTop: `2px solid ${colors.ground}`
					}}
				>
					{line.length > 0 && (
						<Box
							component="svg"
							viewBox="0 0 100 100"
							preserveAspectRatio="none"
							aria-hidden
							sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'hidden' }}
						>
							<polygon
								points={`${line[0].left},100 ${drawn} ${line.at(-1).left},100`}
								fill={colors.table}
							/>
							<polyline
								points={drawn}
								fill="none"
								stroke={colors.water}
								strokeWidth={2}
								strokeLinejoin="round"
								vectorEffect="non-scaling-stroke"
							/>
						</Box>
					)}
					{months.slice(1).map(({ left }) => (
						<Box
							key={left}
							sx={{
								position: 'absolute',
								left: `${left}%`,
								top: 0,
								bottom: 0,
								borderLeft: `1px solid ${alpha(colors.ground, 0.14)}`
							}}
						/>
					))}
					{depths.map(({ top, label }) => (
						<Box
							key={label}
							sx={{
								position: 'absolute',
								left: 0,
								right: 0,
								top: `${top}%`,
								borderTop: `1px dashed ${alpha(colors.ground, 0.35)}`
							}}
						/>
					))}
					{unmeasured && (
						<Box
							sx={{
								...smallSx,
								left: 0,
								width: `${unmeasured.width}%`,
								top: '22%',
								textAlign: 'center',
								color: 'text.secondary'
							}}
						>
							{unmeasured.label}
						</Box>
					)}
					{points.map((point) => (
						<WaterDepthPoint
							key={point.id}
							point={point}
							color={colors.water}
							nearEdge={point.left > (narrow ? 78 : 92)}
						/>
					))}
				</Box>
				{uses.map((use) => (
					<Tooltip
						key={use.id}
						title={use.title}
					>
						<Box
							sx={{
								position: 'absolute',
								left: `${use.left}%`,
								width: `calc(${use.width}% - 2px)`,
								top: useTop,
								height: USE,
								px: use.width > 6 ? 1 : 0,
								overflow: 'hidden',
								textOverflow: 'ellipsis',
								whiteSpace: 'nowrap',
								borderRadius: '3px',
								bgcolor: use.isCurrent ? colors.currentUse : 'action.selected',
								fontSize: '0.75rem',
								lineHeight: `${USE}px`
							}}
						>
							{use.width > (narrow ? 22 : 8) && use.name}
						</Box>
					</Tooltip>
				))}
				{months.map(({ left, label }) => (
					<Box
						key={left}
						sx={{
							...smallSx,
							left: `${left}%`,
							top: monthsTop,
							color: 'text.secondary'
						}}
					>
						{label}
					</Box>
				))}
			</Box>
		</Box>
	);
}
