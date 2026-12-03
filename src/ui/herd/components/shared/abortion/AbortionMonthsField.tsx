import { TextField, Typography, Box } from '@mui/material';

interface AbortionMonthsFieldProps {
	value: string;
	onChange: (value: string) => void;
}

/**
 * "¿De cuántos meses?": shown only when her pregnancy carries no due date to count them from.
 * From 7 months the abortion leaves her with milk (a possible nurse cow). Optional: whoever does
 * not know leaves it blank and the abortion is recorded anyway.
 */
export function AbortionMonthsField({ value, onChange }: AbortionMonthsFieldProps) {
	return (
		<Box>
			<TextField
				label="¿De cuántos meses estaba? (opcional)"
				type="number"
				size="small"
				variant="filled"
				fullWidth
				value={value}
				onChange={(e) => onChange(e.target.value)}
				inputProps={{ min: 1, max: 10, step: 0.5 }}
				sx={{ bgcolor: 'action.hover' }}
			/>
			<Typography
				variant="caption"
				sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}
			>
				Su preñez no tiene fecha de parto. Desde los 7 meses queda con leche y se la marca como posible
				nodriza. Si no lo sabés, dejalo vacío.
			</Typography>
		</Box>
	);
}

export default AbortionMonthsField;
