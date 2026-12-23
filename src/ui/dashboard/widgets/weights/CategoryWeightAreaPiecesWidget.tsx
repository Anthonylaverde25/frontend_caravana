import { useState } from 'react';
import { Box, Skeleton, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { WidgetRenderProps } from '../../types/dashboard.types';
import { WidgetCard } from '../../components/primitives/WidgetCard';
import { useCategoryWeightsData } from './hooks/useCategoryWeightsData';
import {
	CategoryWeightAreaPiecesPlot,
	CategoryWeightPlotMode,
	CategoryWeightChartStyle
} from './components/CategoryWeightAreaPiecesPlot';
import { formatNumber, formatPercent } from '../../theme/formatters';

type ViewOption = 'bar_avg' | 'area_avg' | 'biomass';

export function CategoryWeightAreaPiecesWidget({ instance }: WidgetRenderProps) {
	const [viewOption, setViewOption] = useState<ViewOption>('bar_avg');

	const {
		categories,
		totalHeads,
		totalWeighed,
		totalBiomass,
		overallAvgWeight,
		overallCoveragePct,
		isLoading,
		hasData
	} = useCategoryWeightsData();

	const mode: CategoryWeightPlotMode = viewOption === 'biomass' ? 'biomass' : 'average';
	const chartStyle: CategoryWeightChartStyle = viewOption === 'area_avg' ? 'area' : 'bar';

	const modeToggle = (
		<ToggleButtonGroup
			size="small"
			exclusive
			value={viewOption}
			onChange={(_, val: ViewOption | null) => val && setViewOption(val)}
			aria-label="Tipo de visualización de peso"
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
			<ToggleButton value="bar_avg">Barras</ToggleButton>
			<ToggleButton value="area_avg">Área</ToggleButton>
			<ToggleButton value="biomass">Biomasa</ToggleButton>
		</ToggleButtonGroup>
	);

	return (
		<WidgetCard
			title={instance.title ?? 'Kilogramos por Categoría'}
			actions={modeToggle}
			flush
		>
			{/* Clean 3-cell ledger summary strip (replaces stacked chips) */}
			<Box
				sx={{
					display: 'grid',
					gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(3, minmax(0, 1fr))' },
					borderBottom: 1,
					borderColor: 'divider'
				}}
			>
				<Box sx={{ px: 2.25, py: 1.25 }}>
					<Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary' }}>
						{mode === 'average' ? 'Promedio ponderado' : 'Biomasa total'}
					</Typography>
					<Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5, mt: 0.25 }}>
						<Typography
							sx={{
								fontSize: '1.15rem',
								fontWeight: 700,
								color: 'text.primary',
								fontVariantNumeric: 'tabular-nums',
								lineHeight: 1.15
							}}
						>
							{isLoading
								? '—'
								: mode === 'average'
									? formatNumber(overallAvgWeight)
									: formatNumber(totalBiomass)}
						</Typography>
						<Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>
							{mode === 'average' ? 'kg/cab' : 'kg'}
						</Typography>
					</Box>
				</Box>

				<Box
					sx={{
						px: 2.25,
						py: 1.25,
						borderStyle: 'solid',
						borderWidth: 0,
						borderTopWidth: { xs: 1, sm: 0 },
						borderLeftWidth: { xs: 0, sm: 1 },
						borderColor: (t) =>
							t.palette.mode === 'dark'
								? 'rgba(255,255,255,0.07)'
								: 'rgba(15,23,42,0.07)'
					}}
				>
					<Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary' }}>
						Cobertura pesada
					</Typography>
					<Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.625, mt: 0.25 }}>
						<Typography
							sx={{
								fontSize: '1.15rem',
								fontWeight: 700,
								color: 'text.primary',
								fontVariantNumeric: 'tabular-nums',
								lineHeight: 1.15
							}}
						>
							{isLoading ? '—' : formatPercent(overallCoveragePct, 1)}
						</Typography>
						{!isLoading && (
							<Typography
								sx={{ fontSize: '0.72rem', color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}
							>
								{`${formatNumber(totalWeighed)} / ${formatNumber(totalHeads)} cab.`}
							</Typography>
						)}
					</Box>
				</Box>

				<Box
					sx={{
						px: 2.25,
						py: 1.25,
						borderStyle: 'solid',
						borderWidth: 0,
						borderTopWidth: { xs: 1, sm: 0 },
						borderLeftWidth: { xs: 0, sm: 1 },
						borderColor: (t) =>
							t.palette.mode === 'dark'
								? 'rgba(255,255,255,0.07)'
								: 'rgba(15,23,42,0.07)'
					}}
				>
					<Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: 'text.secondary' }}>
						Categorías activas
					</Typography>
					<Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5, mt: 0.25 }}>
						<Typography
							sx={{
								fontSize: '1.15rem',
								fontWeight: 700,
								color: 'text.primary',
								fontVariantNumeric: 'tabular-nums',
								lineHeight: 1.15
							}}
						>
							{isLoading ? '—' : formatNumber(categories.length)}
						</Typography>
						<Typography sx={{ fontSize: '0.72rem', color: 'text.secondary' }}>estratos</Typography>
					</Box>
				</Box>
			</Box>

			{isLoading ? (
				<Box sx={{ p: 2.25 }}>
					<Skeleton variant="rounded" height={320} />
				</Box>
			) : !hasData ? (
				<Box sx={{ py: 6, textAlign: 'center' }}>
					<Typography sx={{ fontSize: '0.84rem', color: 'text.secondary' }}>
						No hay animales activos registrados para graficar pesos por categoría.
					</Typography>
				</Box>
			) : (
				<Box sx={{ px: 2, pt: 1, pb: 1.5 }}>
					<CategoryWeightAreaPiecesPlot
						categories={categories}
						mode={mode}
						chartStyle={chartStyle}
						height={320}
					/>
				</Box>
			)}
		</WidgetCard>
	);
}

export default CategoryWeightAreaPiecesWidget;
