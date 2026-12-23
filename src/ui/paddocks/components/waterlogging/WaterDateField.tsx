import { TextField } from '@mui/material';
import { todayIso } from '@/core/paddocks/domain/rules/paddockRules';

interface WaterDateFieldProps {
	label: string;
	value: string;
	onChange: (value: string) => void;
	error?: string;
	helperText?: string;
}

export default function WaterDateField({ label, value, onChange, error, helperText }: WaterDateFieldProps) {
	return (
		<TextField
			type="date"
			label={label}
			variant="filled"
			fullWidth
			value={value}
			onChange={(event) => onChange(event.target.value)}
			error={!!error}
			helperText={error ?? helperText}
			slotProps={{
				inputLabel: { shrink: true },
				input: { sx: { bgcolor: 'action.hover' } },
				htmlInput: { max: todayIso() }
			}}
		/>
	);
}
