import { Alert, Box, Stack, Typography } from '@mui/material';
import { BoundaryWarning } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { formatHa } from '@/core/paddocks/domain/rules/paddockRules';
import { hectares } from './hectares';

interface BoundaryAreaCardProps {
	/** Live hectares of the closed outline; null while it is still open. */
	measuredHa: number | null;
	declaredHa: string | null;
	warnings: BoundaryWarning[];
	/** What the backend refused on the last save (422), shown until the outline changes. */
	error: string | null;
}

/** Hectares while drawing and the warnings before saving (DI3); none of them blocks the save. */
export default function BoundaryAreaCard({ measuredHa, declaredHa, warnings, error }: BoundaryAreaCardProps) {
	return (
		<Stack spacing={1}>
			<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
				<Typography
					variant="body2"
					color="text.secondary"
				>
					Medidas
				</Typography>
				<Typography sx={{ fontWeight: 600, fontSize: 'section' }}>
					{measuredHa === null ? '—' : hectares(measuredHa)}
				</Typography>
			</Box>
			<Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
				<Typography
					variant="body2"
					color="text.secondary"
				>
					Declaradas
				</Typography>
				<Typography
					variant="body2"
					sx={{ fontWeight: 600 }}
				>
					{formatHa(declaredHa) ?? 'Sin cargar'}
				</Typography>
			</Box>
			{warnings.map((w) => (
				<Alert
					key={`${w.code}-${w.message}`}
					severity="warning"
					sx={{ fontSize: 'support', py: 0.25 }}
				>
					{w.message}
				</Alert>
			))}
			{error && (
				<Alert
					severity="error"
					sx={{ fontSize: 'support', py: 0.25 }}
				>
					{error}
				</Alert>
			)}
		</Stack>
	);
}
