import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Box, ButtonBase, Paper, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { useCaravansSummary } from '@/features/caravans/hooks/useCaravansSummary';
import { buildHerdKpiSummary } from '../../utils/herdKpiSummary';
import { herdBatchPath, UNASSIGNED_ANCHOR, UNASSIGNED_BATCH } from '../../utils/herdFormat';
import { useOriginState } from '@/hooks/useBackUrl';

interface HerdKpiStripProps {
	batches: Batch[];
}

interface KpiCellProps {
	label: string;
	value: string;
	detail: string;
	valueColor?: string;
}

function KpiCell({ label, value, detail, valueColor }: KpiCellProps) {
	return (
		<Box sx={{ px: 2.5, py: 2, display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
			<Typography
				variant="caption"
				sx={{ color: 'text.secondary', fontSize: 'support' }}
			>
				{label}
			</Typography>
			<Typography
				sx={{ fontSize: 'figure', fontWeight: 600, lineHeight: 1.15, color: valueColor ?? 'text.primary' }}
			>
				{value}
			</Typography>
			<Typography
				variant="caption"
				sx={{ color: 'text.secondary' }}
				noWrap
			>
				{detail}
			</Typography>
		</Box>
	);
}

/**
 * Summary of the visible batches: head, active batches, head in service, weighted average weight,
 * and the caravans in no batch as a shortcut to their row.
 */
export function HerdKpiStrip({ batches }: HerdKpiStripProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const { data } = useCaravansSummary({ batchId: UNASSIGNED_BATCH, perPage: 1 });
	const unassignedCount = data?.meta.total ?? 0;
	const summary = useMemo(() => buildHerdKpiSummary(batches, unassignedCount), [batches, unassignedCount]);
	const { unassigned } = summary;

	const goToUnassigned = () => {
		const target = document.getElementById(UNASSIGNED_ANCHOR);

		if (target) {
			target.scrollIntoView({ behavior: 'smooth', block: 'center' });
			return;
		}

		navigate(herdBatchPath(UNASSIGNED_BATCH), { state: origin });
	};

	return (
		<Paper
			component="section"
			aria-label="Resumen"
			elevation={0}
			sx={{
				display: 'grid',
				gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(auto-fit, minmax(190px, 1fr))' },
				border: 1,
				borderColor: 'divider',
				borderRadius: '10px',
				overflow: 'hidden',
				'& > *:not(:last-child)': { borderRight: 1, borderColor: 'divider' }
			}}
		>
			{summary.metrics.map((metric) => (
				<KpiCell
					key={metric.id}
					label={metric.label}
					value={metric.value}
					detail={metric.detail}
					valueColor={metric.valueColor}
				/>
			))}
			<ButtonBase
				onClick={goToUnassigned}
				disabled={unassigned.count === 0}
				sx={{
					display: 'block',
					textAlign: 'left',
					bgcolor: (theme) => (unassigned.count > 0 ? theme.palette.tone.attention.soft : 'transparent')
				}}
			>
				<Box sx={{ px: 2.5, py: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
					<Typography
						variant="caption"
						sx={{ color: unassigned.count > 0 ? 'tone.attention.main' : 'text.secondary', fontSize: 'support' }}
					>
						{unassigned.label}
					</Typography>
					<Typography
						sx={{
							fontSize: 'figure',
							fontWeight: 600,
							lineHeight: 1.15,
							color: unassigned.count > 0 ? 'tone.attention.main' : 'text.primary'
						}}
					>
						{unassigned.value}
					</Typography>
					<Typography
						variant="caption"
						sx={{ color: unassigned.count > 0 ? 'tone.attention.main' : 'text.secondary', textDecoration: unassigned.count > 0 ? 'underline' : 'none' }}
					>
						{unassigned.detail}
					</Typography>
				</Box>
			</ButtonBase>
		</Paper>
	);
}

export default HerdKpiStrip;
