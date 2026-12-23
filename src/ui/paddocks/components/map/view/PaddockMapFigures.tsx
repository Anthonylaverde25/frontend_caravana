import { Box, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';

/** What an occupied paddock carries: heads, load and standing kilos, the ones the system knows. */
export default function PaddockMapFigures({ paddock }: { paddock: PaddockOccupancy }) {
	const { heads, headsPerHa, totalKg } = paddock;
	const figures = [
		{ label: 'Adentro', value: heads, unit: heads === 1 ? 'cabeza' : 'cabezas' },
		...(headsPerHa === null ? [] : [{ label: 'Carga', value: headsPerHa, unit: 'cab/ha' }]),
		...(totalKg ? [{ label: 'En pie', value: Math.round(totalKg), unit: 'kg' }] : [])
	];

	return (
		<Box
			component="dl"
			sx={{
				display: 'flex',
				gap: 2,
				m: 0,
				px: 2,
				py: 1.5,
				borderRadius: '12px',
				bgcolor: 'background.paper',
				boxShadow: '0 1px 3px rgba(15, 23, 42, 0.08)'
			}}
		>
			{figures.map(({ label, value, unit }, index) => (
				<Box
					key={label}
					sx={{ flexGrow: 1, ...(index > 0 && { pl: 2, borderLeft: 1, borderColor: 'divider' }) }}
				>
					<Typography
						component="dt"
						sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}
					>
						{label}
					</Typography>
					<Typography
						component="dd"
						sx={{ m: 0, fontSize: '1.125rem', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
					>
						{value.toLocaleString('es-AR')}{' '}
						<Box
							component="span"
							sx={{ fontSize: '0.8125rem', fontWeight: 400, color: 'text.secondary' }}
						>
							{unit}
						</Box>
					</Typography>
				</Box>
			))}
		</Box>
	);
}
