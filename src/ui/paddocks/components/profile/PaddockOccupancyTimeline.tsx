import { Box, Skeleton, Tooltip, Typography } from '@mui/material';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';
import { usePaddockHistory } from '@/features/paddocks/hooks/usePaddockOccupancy';
import { useIsPhone } from '@/hooks/useIsPhone';
import { occupancyTimeline, type TimelineBar } from './occupancyTimeline';
import ProfileSection from './ProfileSection';

const ROW = 36;
const smallSx = { position: 'absolute', whiteSpace: 'nowrap', fontSize: '0.75rem', lineHeight: '16px' } as const;

/** «Ocupación en 12 meses»: which batch was in and when, and how long the paddock rested between them. */
export default function PaddockOccupancyTimeline({ paddockId }: { paddockId: number }) {
	const { data: stays = [], isLoading, isError } = usePaddockHistory(paddockId);
	const narrow = useIsPhone();
	const timeline = occupancyTimeline(stays, todayIso(), narrow);
	const names = { xs: 104, sm: 148 };

	return (
		<ProfileSection
			title="Ocupación en 12 meses"
			note={timeline?.longestRest}
		>
			{isLoading && (
				<Skeleton
					variant="rounded"
					height={140}
				/>
			)}
			{!isLoading && !timeline && (
				<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
					{isError ? 'No se pudo cargar la ocupación.' : 'No tuvo lotes en los últimos 12 meses.'}
				</Typography>
			)}
			{timeline && (
				<Box sx={{ display: 'flex' }}>
					<Box sx={{ flexShrink: 0, width: names }}>
						{timeline.rows.map(({ batchId, name }) => (
							<Box
								key={batchId}
								title={name}
								sx={{ display: 'flex', alignItems: 'center', height: ROW, pr: 1.5 }}
							>
								<Typography
									noWrap
									sx={{ fontSize: '0.8125rem' }}
								>
									{name}
								</Typography>
							</Box>
						))}
					</Box>
					<Box sx={{ position: 'relative', flex: 1, minWidth: 0, height: timeline.rows.length * ROW + 28 }}>
						{timeline.months.map(({ left, label }, index) => (
							<Box key={left}>
								<Box
									sx={{
										position: 'absolute',
										left: `${left}%`,
										top: 0,
										height: timeline.rows.length * ROW,
										borderLeft: 1,
										borderColor: 'divider',
										opacity: 0.7
									}}
								/>
								{!(narrow && index % 2) && (
									<Box
										sx={{
											...smallSx,
											left: `${left}%`,
											top: timeline.rows.length * ROW + 8,
											color: 'text.secondary'
										}}
									>
										{label}
									</Box>
								)}
							</Box>
						))}
						{timeline.rows.map(({ batchId, bars }, index) =>
							bars.map((bar) => (
								<Bar
									key={`${batchId}-${bar.key}`}
									bar={bar}
									top={index * ROW + 8}
								/>
							))
						)}
					</Box>
				</Box>
			)}
			{timeline && timeline.hidden > 0 && (
				<Typography sx={{ mt: 1, fontSize: '0.8125rem', color: 'text.secondary' }}>
					{timeline.hidden === 1 ? 'Y un lote más' : `Y ${timeline.hidden} lotes más`}
				</Typography>
			)}
		</ProfileSection>
	);
}

function Bar({ bar, top }: { bar: TimelineBar; top: number }) {
	const side =
		bar.labelSide === 'left' ? { right: `${100 - bar.left}%`, mr: 1 } : { left: `${bar.left + bar.width}%`, ml: 1 };

	return (
		<>
			<Tooltip title={bar.title}>
				<Box
					tabIndex={0}
					role="img"
					aria-label={bar.title}
					sx={{
						position: 'absolute',
						left: `${bar.left}%`,
						width: `${bar.width}%`,
						top,
						height: 20,
						borderRadius: '3px',
						bgcolor: bar.isCurrent ? '#7FA98A' : 'text.disabled',
						opacity: bar.isCurrent ? 1 : 0.45
					}}
				/>
			</Tooltip>
			{bar.labelSide && (
				<Box
					aria-hidden
					sx={{ ...smallSx, ...side, top: top + 2 }}
				>
					{bar.days}
				</Box>
			)}
		</>
	);
}
