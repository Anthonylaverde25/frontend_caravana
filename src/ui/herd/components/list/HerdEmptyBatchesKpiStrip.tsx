import { useMemo } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';

/** Summary of «Lotes Vacíos»: how many there are and where they could take animals. */
export default function HerdEmptyBatchesKpiStrip({
	batches,
	totalEmptyCount,
	activeFiltersCount
}: {
	batches: Batch[];
	totalEmptyCount: number;
	activeFiltersCount: number;
}) {
	const uniqueFarms = useMemo(
		() => new Set(batches.map((b) => b.farm_name).filter(Boolean)).size,
		[batches]
	);
	const uniqueActivities = useMemo(
		() => new Set(batches.map((b) => b.activity_name).filter(Boolean)).size,
		[batches]
	);

	return (
		<Paper
			component="section"
			aria-label="Resumen de Lotes Vacíos"
			elevation={0}
			sx={{
				display: 'grid',
				gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(auto-fit, minmax(200px, 1fr))' },
				border: 1,
				borderColor: 'divider',
				borderRadius: '10px',
				overflow: 'hidden',
				'& > *:not(:last-child)': { borderRight: 1, borderColor: 'divider' }
			}}
		>
			<Box sx={{ px: 2.5, py: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
				<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'support' }}>
					Lotes vacíos disponibles
				</Typography>
				<Typography sx={{ fontSize: 'figure', fontWeight: 600, lineHeight: 1.15, color: 'text.primary' }}>
					{batches.length.toLocaleString('es-AR')}
				</Typography>
				<Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
					{activeFiltersCount > 0 ? `de ${totalEmptyCount} lotes vacíos` : 'sin hacienda asignada'}
				</Typography>
			</Box>

			<Box sx={{ px: 2.5, py: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
				<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'support' }}>
					Establecimientos
				</Typography>
				<Typography sx={{ fontSize: 'figure', fontWeight: 600, lineHeight: 1.15, color: 'text.primary' }}>
					{uniqueFarms.toLocaleString('es-AR')}
				</Typography>
				<Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
					con disponibilidad de potrero
				</Typography>
			</Box>

			<Box sx={{ px: 2.5, py: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
				<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'support' }}>
					Actividades configuradas
				</Typography>
				<Typography sx={{ fontSize: 'figure', fontWeight: 600, lineHeight: 1.15, color: 'text.primary' }}>
					{uniqueActivities.toLocaleString('es-AR')}
				</Typography>
				<Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
					destinos productivos listos
				</Typography>
			</Box>

			<Box sx={{ px: 2.5, py: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
				<Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 'support' }}>
					Carga Animal
				</Typography>
				<Typography sx={{ fontSize: 'figure', fontWeight: 600, lineHeight: 1.15, color: 'tone.done.main' }}>
					0 cab.
				</Typography>
				<Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
					listos para ingreso o traslado
				</Typography>
			</Box>
		</Paper>
	);
}
