import { Stack, Typography } from '@mui/material';
import type { DiagnosisBatchSummary } from '@/features/gestation/hooks/useServiceOrders';
import { notDiagnosedTexts } from '../../utils/unplannedExposure';

interface DiagnosisByBatchLinesProps {
	byBatch: DiagnosisBatchSummary[];
}

/**
 * V14: the tacto of an order that served several batches, one line per batch with its own rate. The
 * order's rate mixes them; each batch is read on its own (composition effect). The ones left with the
 * bulls without planning it go in their own group: they are not in the order's rate.
 */
export default function DiagnosisByBatchLines({ byBatch }: DiagnosisByBatchLinesProps) {
	if (byBatch.length < 2) return null;

	return (
		<Stack spacing={1}>
			<BatchGroup
				title="Por lote servido"
				batches={byBatch.filter((b) => b.entry_kind !== 'UNPLANNED')}
			/>
			<BatchGroup
				title="Exposición no planificada"
				batches={byBatch.filter((b) => b.entry_kind === 'UNPLANNED')}
			/>
		</Stack>
	);
}

function BatchGroup({ title, batches }: { title: string; batches: DiagnosisBatchSummary[] }) {
	if (batches.length === 0) return null;

	return (
		<Stack spacing={0.25}>
			<Typography
				variant="caption"
				sx={{ fontWeight: 600, color: 'text.secondary' }}
			>
				{title}
			</Typography>
			{batches.map((b) => (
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
						{figuresOf(b)}
						{b.pregnancy_rate !== null && (
							<Typography
								component="span"
								variant="caption"
								sx={{ fontWeight: 600, color: 'text.primary' }}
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

function figuresOf(b: DiagnosisBatchSummary): string {
	return [
		`${b.pregnant} preñada(s)`,
		`${b.empty} vacía(s)`,
		b.unchecked > 0 && `${b.unchecked} sin tactar`,
		...notDiagnosedTexts(b.not_diagnosed, b.in_other_order)
	]
		.filter(Boolean)
		.join(' · ');
}
