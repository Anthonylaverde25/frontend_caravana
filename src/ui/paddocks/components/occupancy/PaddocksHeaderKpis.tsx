import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Box, ButtonBase, Tooltip, Typography } from '@mui/material';
import { alpha, type SxProps, type Theme } from '@mui/material/styles';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { useCaravansSummary } from '@/features/caravans/hooks/useCaravansSummary';
import { headerActionCellsContainerSx } from '@/ui/home/components/headerActionCellSx';
import { buildHerdKpiSummary } from '@/ui/herd/utils/herdKpiSummary';
import { herdBatchPath, UNASSIGNED_BATCH } from '@/ui/herd/utils/herdFormat';
import { useOriginState } from '@/hooks/useBackUrl';

interface PaddocksHeaderKpisProps {
	batches: Batch[];
}

const baseKpiCellSx = {
	minHeight: 48,
	height: '100%',
	px: 2,
	py: 0.5,
	borderRadius: 0,
	borderLeft: 1,
	borderColor: 'divider',
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'center',
	alignItems: 'flex-start',
	gap: '3px',
	flexShrink: 0,
	textAlign: 'left',
	userSelect: 'none'
};

const kpiLabelSx = {
	fontSize: '0.62rem',
	fontWeight: 600,
	lineHeight: 1,
	letterSpacing: '0.045em',
	textTransform: 'uppercase' as const,
	whiteSpace: 'nowrap' as const
};

const kpiValueSx = {
	fontSize: '1.18rem',
	fontWeight: 800,
	lineHeight: 1.05,
	letterSpacing: '-0.02em',
	fontVariantNumeric: 'tabular-nums',
	whiteSpace: 'nowrap' as const
};

const informativeKpiCellSx: SxProps<Theme> = [
	baseKpiCellSx,
	{
		cursor: 'default',
		bgcolor: (theme) =>
			theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.025) : theme.palette.background.default
	}
];

const containerSx: SxProps<Theme> = [
	...(Array.isArray(headerActionCellsContainerSx) ? headerActionCellsContainerSx : [headerActionCellsContainerSx]),
	{
		maxWidth: '100%',
		overflowX: 'auto',
		scrollbarWidth: 'none',
		'&::-webkit-scrollbar': { display: 'none' }
	}
];

const warningKpiCellSx: SxProps<Theme> = [
	baseKpiCellSx,
	{
		bgcolor: (theme) => alpha(theme.palette.warning.main, theme.palette.mode === 'dark' ? 0.14 : 0.08),
		transition: 'background-color 0.15s ease',
		'&:hover': {
			bgcolor: (theme) => alpha(theme.palette.warning.main, theme.palette.mode === 'dark' ? 0.22 : 0.14)
		},
		'&.Mui-focusVisible': {
			outline: 'none',
			boxShadow: (theme) => `inset 0 0 0 2px ${theme.palette.warning.main}`
		}
	}
];

function KpiTooltipContent({ label, detail }: { label: string; detail: string }) {
	return (
		<Box sx={{ py: 0.25 }}>
			<Typography sx={{ fontSize: '0.72rem', fontWeight: 700, lineHeight: 1.3 }}>{label}</Typography>
			<Typography sx={{ fontSize: '0.7rem', opacity: 0.9, lineHeight: 1.3 }}>{detail}</Typography>
		</Box>
	);
}

/**
 * Right-edge informative KPI cells for /paddocks inside HomeViewHeader.
 * Shares the 48px sharp-corner rectangular cell geometry of header actions while keeping
 * read-only metrics calm and non-interactive (only "Sin lote" is clickable when > 0).
 */
export function PaddocksHeaderKpis({ batches }: PaddocksHeaderKpisProps) {
	const navigate = useNavigate();
	const origin = useOriginState();
	const { data } = useCaravansSummary({ batchId: UNASSIGNED_BATCH, perPage: 1 });
	const unassignedCount = data?.meta.total ?? 0;
	const summary = useMemo(() => buildHerdKpiSummary(batches, unassignedCount), [batches, unassignedCount]);
	const { unassigned } = summary;
	const hasUnassigned = unassigned.count > 0;

	return (
		<Box
			component="section"
			aria-label="Resumen de hacienda"
			sx={containerSx}
		>
			{summary.metrics.map((metric) => (
				<Tooltip
					key={metric.id}
					arrow
					placement="bottom"
					title={
						<KpiTooltipContent
							label={metric.label}
							detail={metric.detail}
						/>
					}
				>
					<Box sx={informativeKpiCellSx}>
						<Typography
							component="span"
							sx={{ ...kpiLabelSx, color: 'text.secondary' }}
						>
							{metric.compactLabel}
						</Typography>
						<Typography
							component="span"
							sx={{ ...kpiValueSx, color: metric.valueColor ?? 'text.primary' }}
						>
							{metric.value}
						</Typography>
					</Box>
				</Tooltip>
			))}

			<Tooltip
				arrow
				placement="bottom"
				title={
					<KpiTooltipContent
						label={unassigned.label}
						detail={unassigned.detail}
					/>
				}
			>
				{hasUnassigned ? (
					<ButtonBase
						onClick={() => navigate(herdBatchPath(UNASSIGNED_BATCH), { state: origin })}
						aria-label={`${unassigned.label}: ${unassigned.value}. ${unassigned.detail}`}
						sx={warningKpiCellSx}
					>
						<Typography
							component="span"
							sx={{ ...kpiLabelSx, color: 'warning.dark' }}
						>
							{unassigned.compactLabel}
						</Typography>
						<Typography
							component="span"
							sx={{ ...kpiValueSx, color: 'warning.dark' }}
						>
							{unassigned.value}
						</Typography>
					</ButtonBase>
				) : (
					<Box sx={informativeKpiCellSx}>
						<Typography
							component="span"
							sx={{ ...kpiLabelSx, color: 'text.secondary' }}
						>
							{unassigned.compactLabel}
						</Typography>
						<Typography
							component="span"
							sx={{ ...kpiValueSx, color: 'text.primary' }}
						>
							{unassigned.value}
						</Typography>
					</Box>
				)}
			</Tooltip>
		</Box>
	);
}

export default PaddocksHeaderKpis;
