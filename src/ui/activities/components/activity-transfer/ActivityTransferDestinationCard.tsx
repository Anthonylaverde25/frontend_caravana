import { Box, Chip, Paper, Stack, Typography, alpha } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import type { ActivityTotals } from './activityTransfer';

interface ActivityTransferDestinationCardProps {
	totals: { activities: ActivityTotals[]; missing: number };
}

/**
 * "3. Destino": every activity and batch the ticked animals go to, with its head count. Each activity
 * is one transfer order. A batch receiving 1 where 30 were expected shows before anything moves.
 */
export default function ActivityTransferDestinationCard({ totals }: ActivityTransferDestinationCardProps) {
	const orders = totals.activities.length;

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Typography sx={sectionTitleSx}>3. Destino</Typography>

			{orders === 0 ? (
				<Typography
					variant="body2"
					color="text.disabled"
					sx={{ mt: 1.5, fontStyle: 'italic' }}
				>
					Elegí el lote destino en la grilla: de a uno en cada celda, o en masa desde la barra «Aplicar a…».
				</Typography>
			) : (
				<Stack
					spacing={1.5}
					sx={{ mt: 1.5 }}
				>
					{totals.activities.map((activity) => (
						<Box key={activity.activityId}>
							<Stack
								direction="row"
								spacing={1}
								alignItems="center"
								sx={{
									px: 1.25,
									py: 0.75,
									borderRadius: '6px',
									bgcolor: alpha(activity.activityColor, 0.1)
								}}
							>
								<Box
									sx={{
										width: 8,
										height: 8,
										borderRadius: '50%',
										bgcolor: activity.activityColor,
										flexShrink: 0
									}}
								/>
								<Typography
									sx={{
										flex: 1,
										fontWeight: 800,
										fontSize: '0.78rem',
										color: activity.activityColor,
										textTransform: 'uppercase',
										letterSpacing: '0.04em'
									}}
								>
									{activity.activityName}
								</Typography>
								<Typography
									variant="caption"
									sx={{ fontWeight: 700, color: 'text.secondary' }}
								>
									{`${activity.head} cab.`}
								</Typography>
							</Stack>
							{activity.batches.map(({ ref, count }) => (
								<Stack
									key={ref.batchId}
									direction="row"
									spacing={1}
									alignItems="center"
									sx={{ pl: 1.25, pt: 0.75 }}
								>
									<FuseSvgIcon
										size={14}
										sx={{ color: 'text.secondary' }}
									>
										heroicons-outline:arrow-right
									</FuseSvgIcon>
									<Typography
										variant="body2"
										noWrap
										sx={{ fontWeight: 700, flex: 1, minWidth: 0 }}
									>
										{ref.batchName}
									</Typography>
									{ref.isNew && (
										<Chip
											label="Nuevo"
											size="small"
											color="success"
											variant="outlined"
											sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
										/>
									)}
									<Typography
										variant="body2"
										sx={{ fontWeight: 800, color: 'primary.main', whiteSpace: 'nowrap' }}
									>
										{`${count} cab.`}
									</Typography>
								</Stack>
							))}
						</Box>
					))}

					{orders > 1 && (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							{`Van a ${orders} actividades: se genera una orden por actividad.`}
						</Typography>
					)}
				</Stack>
			)}

			{totals.missing > 0 && orders > 0 && (
				<Typography
					variant="caption"
					component="p"
					sx={{ mt: 1, color: 'warning.dark', fontWeight: 700 }}
				>
					{`${totals.missing} animal(es) sin lote destino`}
				</Typography>
			)}
		</Paper>
	);
}
