import { Box, Typography } from '@mui/material';
import type { WaterTableSalinityReference } from '@/core/paddocks/domain/entities/PaddockWaterTableSalinity';

/** The ranges a salinity is read by, and where they come from. In grey: they tell about the water, they judge nothing. */
export default function SalinityReference({ reference }: { reference: WaterTableSalinityReference }) {
	return (
		<Box sx={{ color: 'text.secondary', fontSize: '0.8125rem' }}>
			<Box
				component="dl"
				sx={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', columnGap: 2, rowGap: 0.25, m: 0 }}
			>
				{reference.levels.map(({ level, range, label }) => (
					<Box
						key={level}
						sx={{ display: 'contents' }}
					>
						<dt>{range}</dt>
						<Box
							component="dd"
							sx={{ m: 0 }}
						>
							{label}
						</Box>
					</Box>
				))}
			</Box>
			<Typography sx={{ mt: 0.5, fontSize: '0.75rem' }}>{`Referencia: ${reference.source}.`}</Typography>
		</Box>
	);
}
