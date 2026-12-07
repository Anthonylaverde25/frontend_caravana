import { useState } from 'react';
import {
	Box,
	Skeleton,
	ToggleButton,
	ToggleButtonGroup
} from '@mui/material';
import { WidgetRenderProps } from '../../types/dashboard.types';
import { WidgetCard } from '../../components/primitives/WidgetCard';
import { DASHBOARD_COLORS } from '../../theme/dashboardTokens';
import { SexVolumeMatrixTable } from './components/HerdVolumeMatrixTable';
import { SexCategoryBarList } from './components/SexCategoryBarList';
import { useHerdVolumeData } from './hooks/useHerdVolumeData';
import { formatNumber, formatPercent } from '../../theme/formatters';

type ViewMode = 'chart' | 'table';

export function StockFemalesMatrixWidget({ instance }: WidgetRenderProps) {
	const [viewMode, setViewMode] = useState<ViewMode>('chart');
	const { hierarchy, maxCategoryHeads, isLoading } = useHerdVolumeData();
	const females = hierarchy.females;

	return (
		<WidgetCard
			title={instance.title ?? 'Existencias · Hembras'}
			subtitle={`${formatNumber(females.heads)} cabezas · ${formatPercent(females.pctOfTotal, 1)} del rodeo general`}
			actions={
				<ToggleButtonGroup
					size="small"
					exclusive
					value={viewMode}
					onChange={(_, val: ViewMode | null) => val && setViewMode(val)}
					aria-label="Modo de visualización"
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
					<ToggleButton value="chart">Barras</ToggleButton>
					<ToggleButton value="table">Detalle</ToggleButton>
				</ToggleButtonGroup>
			}
		>
			{isLoading ? (
				<Box sx={{ py: 1 }}>
					<Skeleton variant="rounded" height={160} />
				</Box>
			) : viewMode === 'table' ? (
				<SexVolumeMatrixTable
					data={females}
					totalHerdHeads={hierarchy.totalHeads}
					accentColor={DASHBOARD_COLORS.accent}
					hideOuterHeader
				/>
			) : (
				<SexCategoryBarList
					data={females}
					sharedMaxHeads={maxCategoryHeads}
					accentColor={DASHBOARD_COLORS.accent}
				/>
			)}
		</WidgetCard>
	);
}

export default StockFemalesMatrixWidget;
