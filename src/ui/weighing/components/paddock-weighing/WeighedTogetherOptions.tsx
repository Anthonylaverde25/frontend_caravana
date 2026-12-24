import { Alert, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import type { SharedCategory } from './paddockWeighingFormModel';

interface WeighedTogetherOptionsProps {
	shared: SharedCategory[];
	together: Set<string>;
	onToggle: (categoryKey: string, together: boolean) => void;
}

const listOf = (names: string[]) =>
	names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;

const kg = (value: number | null) =>
	value === null ? 'sin peso' : `${value.toLocaleString('es-AR', { maximumFractionDigits: 0 })} kg`;

/**
 * A category grazing in several batches is weighed batch by batch unless the operator says it went
 * through together. Then one average covers them all, and it is worth a warning when their current
 * weights are far apart: the shared figure would be false for both.
 */
export function WeighedTogetherOptions({ shared, together, onToggle }: WeighedTogetherOptionsProps) {
	if (shared.length === 0) return null;

	return (
		<Stack
			spacing={0.75}
			sx={{ mb: 1.5 }}
		>
			{shared.map((category) => (
				<Stack
					key={category.key}
					spacing={0.5}
				>
					<FormControlLabel
						control={
							<Checkbox
								size="small"
								checked={together.has(category.key)}
								onChange={(e) => onToggle(category.key, e.target.checked)}
							/>
						}
						label={
							<Typography variant="body2">
								<b>{category.name}</b> de {listOf(category.batches.map((b) => b.name))} se pesaron
								juntos
							</Typography>
						}
						sx={{ mr: 0 }}
					/>
					{together.has(category.key) && category.farApart && (
						<Alert
							severity="warning"
							sx={{ fontSize: 'support', py: 0.5 }}
						>
							Hoy pesan muy distinto (
							{category.batches.map((b) => `${b.name} ${kg(b.averageKg)}`).join(' · ')}): un solo promedio
							no describe a ninguno. Si podés, cargalos por separado.
						</Alert>
					)}
				</Stack>
			))}
		</Stack>
	);
}
