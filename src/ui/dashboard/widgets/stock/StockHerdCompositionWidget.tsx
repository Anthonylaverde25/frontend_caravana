import { useState } from 'react';
import { Box, Skeleton, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { WidgetRenderProps } from '../../types/dashboard.types';
import { WidgetCard } from '../../components/primitives/WidgetCard';
import { useHerdVolumeData } from './hooks/useHerdVolumeData';
import { HerdCompositionBarChart } from './components/HerdCompositionBarChart';
import { HerdCompositionSankeyChart } from './components/HerdCompositionSankeyChart';
import { HerdCompositionDetailTable } from './components/HerdCompositionDetailTable';
import { formatNumber, formatPercent } from '../../theme/formatters';

type CompositionViewMode = 'bars' | 'flow' | 'detail';

/**
 * Unified herd demography widget: combines Hembras and Machos by category in a single
 * shared-scale chart, with quick toggles to Sankey flow and tabular detail.
 */
export function StockHerdCompositionWidget({ instance }: WidgetRenderProps) {
	const [mode, setMode] = useState<CompositionViewMode>('bars');
	const { hierarchy, isLoading } = useHerdVolumeData();

	const subtitle = `${formatNumber(hierarchy.totalHeads)} cabezas · Hembras ${formatNumber(hierarchy.females.heads)} (${formatPercent(hierarchy.females.pctOfTotal, 1)}) · Machos ${formatNumber(hierarchy.males.heads)} (${formatPercent(hierarchy.males.pctOfTotal, 1)})`;

	return (
		<WidgetCard
			title={instance.title ?? 'Composición del Rodeo'}
			subtitle={subtitle}
			flush={mode === 'detail'}
			actions={
				<ToggleButtonGroup
					size="small"
					exclusive
					value={mode}
					onChange={(_, val: CompositionViewMode | null) => val && setMode(val)}
					aria-label="Modo de visualización de composición del rodeo"
					sx={{
						'& .MuiToggleButton-root': {
							py: 0.25,
							px: 1,
							fontSize: '0.72rem',
							textTransform: 'none',
							fontWeight: 600,
							borderRadius: '4px'
						}
					}}
				>
					<ToggleButton value="bars">Columnas</ToggleButton>
					<ToggleButton value="flow">Flujo</ToggleButton>
					<ToggleButton value="detail">Detalle</ToggleButton>
				</ToggleButtonGroup>
			}
		>
			{isLoading ? (
				<Box sx={{ p: mode === 'detail' ? 2 : 0 }}>
					<Skeleton variant="rounded" height={250} />
				</Box>
			) : mode === 'detail' ? (
				<HerdCompositionDetailTable hierarchy={hierarchy} />
			) : mode === 'flow' ? (
				<HerdCompositionSankeyChart hierarchy={hierarchy} />
			) : (
				<HerdCompositionBarChart hierarchy={hierarchy} />
			)}
		</WidgetCard>
	);
}

export default StockHerdCompositionWidget;
