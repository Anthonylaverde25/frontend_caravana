import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { PaddockOccupant } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { formatDate as formatPaddockDate, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import { useBatchOverview } from '@/features/batches/hooks/useBatchOverview';
import { formatDate, formatKg, formatPercent, hasMixedWeights } from '@/ui/herd/utils/herdFormat';
import PaddockBatchCompositionSection from './PaddockBatchCompositionSection';

interface PaddockBatchQuickDrawerBodyProps {
	occupant: PaddockOccupant;
	batch?: Batch;
	onTagCalves?: (batchId: number) => void;
}

/**
 * Lightweight quick-peek body for a batch clicked from a paddock card:
 * 4 key metrics, sex & category composition, Cría reproductive snapshot, and active alerts.
 */
export default function PaddockBatchQuickDrawerBody({
	occupant,
	batch,
	onTagCalves
}: PaddockBatchQuickDrawerBodyProps) {
	const { data: overview, isLoading } = useBatchOverview(occupant.id);

	const mixed = batch ? hasMixedWeights(batch) : false;
	const weightLabel = mixed ? 'Kg totales' : 'Peso promedio';
	const weightValue = mixed
		? formatKg(batch?.total_weight ?? occupant.totalKg, 0)
		: formatKg(batch?.current_weight ?? null);
	const weightHint = !mixed && (batch?.total_weight ?? occupant.totalKg)
		? `Total: ${formatKg(batch?.total_weight ?? occupant.totalKg, 0)}`
		: batch?.weighed_count != null
			? `${batch.weighed_count} cab. pesadas`
			: null;

	const headHints = [
		batch && batch.nursing_count > 0 ? `${batch.nursing_count} al pie` : null,
		batch && batch.bulls_on_service_count > 0 ? `${batch.bulls_on_service_count} toros en serv.` : null
	].filter(Boolean);

	const metrics = [
		{
			label: 'Cabezas',
			value: occupant.heads.toLocaleString('es-AR'),
			hint: headHints.join(' · ') || null
		},
		{
			label: weightLabel,
			value: weightValue,
			hint: weightHint
		},
		{
			label: 'En este potrero',
			value: sinceLabel(occupant.days ?? 0),
			hint: occupant.since ? `desde el ${formatPaddockDate(occupant.since)}` : null
		},
		{
			label: 'Último pesaje',
			value: isLoading ? '…' : formatDate(overview?.last_weighing_date),
			hint: null
		}
	];

	const repro = overview?.reproductive ?? null;
	const alerts = overview?.alerts ?? [];
	const untagged = batch?.untagged_calf_count ?? 0;

	return (
		<Stack
			spacing={2.5}
			sx={{ p: 2.5 }}
		>
			<Box
				sx={{
					display: 'grid',
					gridTemplateColumns: 'repeat(2, 1fr)',
					gap: 1.25
				}}
			>
				{metrics.map((metric) => (
					<Box
						key={metric.label}
						sx={{
							px: 1.75,
							py: 1.25,
							borderRadius: '8px',
							bgcolor: 'background.default',
							border: 1,
							borderColor: 'divider'
						}}
					>
						<Typography
							sx={{
								fontSize: 'min',
								fontWeight: 600,
								color: 'text.secondary'
							}}
						>
							{metric.label}
						</Typography>
						<Typography
							sx={{
								fontSize: 'section',
								fontWeight: 600,
								mt: 0.35,
								lineHeight: 1.2,
								fontVariantNumeric: 'tabular-nums'
							}}
						>
							{metric.value}
						</Typography>
						{metric.hint && (
							<Typography
								noWrap
								sx={{ fontSize: 'min', color: 'text.secondary', mt: 0.25 }}
							>
								{metric.hint}
							</Typography>
						)}
					</Box>
				))}
			</Box>

			<PaddockBatchCompositionSection
				overview={overview}
				isLoading={isLoading}
			/>

			{repro && repro.females > 0 && (
				<Box>
					<Typography sx={{ fontSize: 'support', fontWeight: 600, mb: 1 }}>Estado reproductivo</Typography>
					<Box
						sx={() => ({
							display: 'grid',
							gridTemplateColumns: 'repeat(4, 1fr)',
							gap: 1,
							p: 1.5,
							borderRadius: '8px',
							bgcolor: 'background.default',
							border: 1,
							borderColor: 'divider'
						})}
					>
						<Box>
							<Typography sx={{ fontSize: 'min', color: 'text.secondary' }}>Preñadas</Typography>
							<Typography sx={{ fontSize: 'section', fontWeight: 600, color: 'success.dark' }}>
								{`${repro.pregnant} (${formatPercent(repro.pregnant, repro.females)})`}
							</Typography>
						</Box>
						<Box>
							<Typography sx={{ fontSize: 'min', color: 'text.secondary' }}>Vacías</Typography>
							<Typography sx={{ fontSize: 'section', fontWeight: 600 }}>{repro.empty}</Typography>
						</Box>
						<Box>
							<Typography sx={{ fontSize: 'min', color: 'text.secondary' }}>Sin diagnóstico</Typography>
							<Typography sx={{ fontSize: 'section', fontWeight: 600 }}>{repro.undiagnosed}</Typography>
						</Box>
						<Box>
							<Typography sx={{ fontSize: 'min', color: 'text.secondary' }}>Atrasadas</Typography>
							<Typography
								sx={{
									fontSize: 'section',
									fontWeight: 600,
									color: repro.overdue > 0 ? 'warning.dark' : 'text.secondary'
								}}
							>
								{repro.overdue}
							</Typography>
						</Box>
					</Box>
				</Box>
			)}

			{(alerts.length > 0 || untagged > 0) && (
				<Stack spacing={1}>
					<Typography sx={{ fontSize: 'support', fontWeight: 600 }}>Alertas y pendientes</Typography>
					{untagged > 0 && (
						<Alert
							severity="warning"
							sx={{ py: 0.4, fontSize: 'support', borderRadius: '6px' }}
							action={
								batch && onTagCalves ? (
									<Button
										size="small"
										color="inherit"
										onClick={() => onTagCalves(batch.id)}
										sx={{ textTransform: 'none', fontWeight: 600, fontSize: 'min' }}
									>
										Caravanear
									</Button>
								) : undefined
							}
						>
							{untagged === 1
								? '1 cría nacida sin caravana asignada.'
								: `${untagged} crías nacidas sin caravana asignada.`}
						</Alert>
					)}
					{alerts.slice(0, 4).map((alert, idx) => (
						<Alert
							key={`${alert.type}-${idx}`}
							severity={alert.severity}
							sx={{ py: 0.4, fontSize: 'support', borderRadius: '6px' }}
						>
							{alert.message}
						</Alert>
					))}
				</Stack>
			)}
		</Stack>
	);
}
