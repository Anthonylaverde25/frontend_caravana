import { Stack, Typography } from '@mui/material';
import type { DiagnosisBatchSummary } from '@/features/gestation/hooks/useServiceOrders';

/**
 * V14: the tacto of an order that served several batches, one line per batch with its own rate.
 * The order's rate mixes them; each batch is read on its own (composition effect).
 */
export default function DiagnosisByBatchLines({ byBatch }: { byBatch: DiagnosisBatchSummary[] }) {
	if (byBatch.length < 2) return null;

	return (
		<Stack spacing={0.25}>
			<Typography
				variant="caption"
				sx={{ fontWeight: 700, color: 'text.secondary' }}
			>
				Por lote servido
			</Typography>
			{byBatch.map((b) => (
				<Stack
					key={b.batch_id ?? 'none'}
					direction="row"
					justifyContent="space-between"
					spacing={1}
				>
					<Typography
						variant="caption"
						sx={{ fontWeight: 600 }}
					>
						{b.batch_name ?? 'Sin lote registrado'}
					</Typography>
					<Typography
						variant="caption"
						color="text.secondary"
					>
						{`${b.pregnant} preñada(s) · ${b.empty} vacía(s)${b.unchecked ? ` · ${b.unchecked} sin tactar` : ''}`}
						{b.pregnancy_rate !== null && (
							<Typography
								component="span"
								variant="caption"
								sx={{ fontWeight: 700, color: 'text.primary' }}
							>
								{` · ${b.pregnancy_rate.toLocaleString('es-AR')} %`}
							</Typography>
						)}
					</Typography>
				</Stack>
			))}
		</Stack>
	);
}
