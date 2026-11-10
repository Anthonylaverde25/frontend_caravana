import { Box, Paper, Stack, Typography, alpha } from '@mui/material';
import type { ActivityBatch } from '@/core/activities/domain/entities/Activity';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import { managementSystemLabel } from '../production-sheet/managementSystem';

export type TransferSourceBatch = ActivityBatch & { activityName?: string; activityColor?: string };

interface ActivityTransferSourceCardProps {
	batch: TransferSourceBatch;
	/** Live animals listed in the grid. */
	headCount: number;
}

const formatKg = (kg: number) => `${Math.round(kg).toLocaleString('es-AR')} kg`;

/** "1. Lote de origen": the batch the animals leave from and the activity it belongs to. Read-only. */
export default function ActivityTransferSourceCard({ batch, headCount }: ActivityTransferSourceCardProps) {
	const color = batch.activityColor ?? '#607d8b';
	const pending = batch.pendingIdentificationCount ?? 0;

	const facts: { label: string; value: string }[] = [
		{ label: 'Tipo de lote', value: batch.batchTypeName ?? '—' },
		{ label: 'Sistema de manejo', value: managementSystemLabel(batch, 'Sin declarar') },
		{ label: 'Cabezas', value: headCount.toLocaleString('es-AR') },
		...(pending > 0 ? [{ label: 'Por identificar', value: pending.toLocaleString('es-AR') }] : []),
		{
			label: 'Peso promedio',
			value: batch.current_weight != null ? `${formatKg(batch.current_weight)}/cab` : 'Sin peso'
		},
		{ label: 'Kg totales', value: batch.total_weight ? formatKg(batch.total_weight) : '—' }
	];

	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Typography sx={sectionTitleSx}>1. Lote de origen</Typography>
			<Stack
				spacing={1.5}
				sx={{ mt: 1.5 }}
			>
				<Box>
					<Typography sx={{ fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.3 }}>{batch.name}</Typography>
					{batch.farmName && (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							{batch.farmName}
						</Typography>
					)}
				</Box>

				{batch.activityName && (
					<Stack
						direction="row"
						spacing={1}
						alignItems="center"
						sx={{ px: 1.25, py: 1, borderRadius: '6px', bgcolor: alpha(color, 0.1) }}
					>
						<Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />
						<Typography
							variant="caption"
							color="text.secondary"
							sx={{ fontWeight: 600 }}
						>
							Actividad
						</Typography>
						<Typography
							sx={{
								fontWeight: 800,
								fontSize: '0.8rem',
								color,
								textTransform: 'uppercase',
								letterSpacing: '0.04em'
							}}
						>
							{batch.activityName}
						</Typography>
					</Stack>
				)}

				<Box
					component="dl"
					sx={{ m: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 2, rowGap: 0.75 }}
				>
					{facts.map((fact) => (
						<Box
							key={fact.label}
							sx={{ display: 'contents' }}
						>
							<Typography
								component="dt"
								variant="body2"
								color="text.secondary"
							>
								{fact.label}
							</Typography>
							<Typography
								component="dd"
								variant="body2"
								sx={{ m: 0, fontWeight: 600, textAlign: 'right' }}
							>
								{fact.value}
							</Typography>
						</Box>
					))}
				</Box>
			</Stack>
		</Paper>
	);
}
