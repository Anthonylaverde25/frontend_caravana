import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Box, ButtonBase, Tooltip, Typography } from '@mui/material';
import { alpha, type SxProps, type Theme } from '@mui/material/styles';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { useCaravansSummary } from '@/features/caravans/hooks/useCaravansSummary';
import { buildHerdKpiSummary } from '@/ui/herd/utils/herdKpiSummary';
import { herdBatchPath, UNASSIGNED_BATCH } from '@/ui/herd/utils/herdFormat';
import useHasModuleNavigation from '@/components/theme-layouts/layout4/hooks/useHasModuleNavigation';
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
	fontSize: 'min',
	fontWeight: 500,
	lineHeight: 1,
	whiteSpace: 'nowrap' as const
};

const kpiValueSx = {
	fontSize: 'section',
	fontWeight: 600,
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

/** The figures share the whole strip, edge to edge; on a phone they slide. */
const containerSx = {
	display: 'flex',
	alignItems: 'stretch',
	flexGrow: 1,
	minWidth: 0,
	mr: { xs: -1.5, sm: -2 },
	overflowX: 'auto',
	scrollbarWidth: 'none',
	'&::-webkit-scrollbar': { display: 'none' },
	'& > *': { flex: '1 0 auto' },
	'& > :first-of-type': { borderLeft: 0 }
} as const;

const warningKpiCellSx: SxProps<Theme> = [
	baseKpiCellSx,
	{
		bgcolor: 'tone.attention.soft',
		transition: 'background-color 0.15s ease',
		'&:hover': { bgcolor: 'tone.attention.soft' },
		'&.Mui-focusVisible': {
			outline: 'none',
			boxShadow: (theme) => `inset 0 0 0 2px ${theme.palette.warning.main}`
		}
	}
];

function KpiTooltipContent({ label, detail }: { label: string; detail: string }) {
	return (
		<Box sx={{ py: 0.25 }}>
			<Typography sx={{ fontSize: 'min', fontWeight: 600, lineHeight: 1.3 }}>{label}</Typography>
			<Typography sx={{ fontSize: 'min', opacity: 0.9, lineHeight: 1.3 }}>{detail}</Typography>
		</Box>
	);
}

/**
 * Strip of figures under the menu of /paddocks, inside HomeViewHeader: read-only cells (only "Sin lote" is clickable when > 0).
 */
export function PaddocksHeaderKpis({ batches }: PaddocksHeaderKpisProps) {
	const navigate = useNavigate();
	const hasModuleNavigation = useHasModuleNavigation();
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
			sx={{ ...containerSx, ml: { xs: -1.5, sm: -2, md: hasModuleNavigation ? -2 : 0 } }}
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
							{metric.note && (
								<Box
									component="span"
									sx={{
										ml: 0.75,
										fontSize: 'min',
										fontWeight: 500,
										letterSpacing: 0,
										color: 'tone.attention.main'
									}}
								>
									{metric.note}
								</Box>
							)}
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
							sx={{ ...kpiLabelSx, color: 'tone.attention.main' }}
						>
							{unassigned.compactLabel}
						</Typography>
						<Typography
							component="span"
							sx={{ ...kpiValueSx, color: 'tone.attention.main' }}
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
