import { MenuItem, Stack, TextField } from '@mui/material';
import { DEHORNING_METHOD_LABELS, type DehorningMethod } from '@/core/caravans/domain/entities/Dehorning';

interface DehorningFieldsProps {
	dehornedOn: string;
	method: DehorningMethod | '';
	notes: string;
	onDehornedOnChange: (value: string) => void;
	onMethodChange: (value: DehorningMethod | '') => void;
	onNotesChange: (value: string) => void;
}

const filledSx = {
	'& .MuiFilledInput-root': {
		bgcolor: (theme: { palette: { action: { hover: string } } }) => theme.palette.action.hover,
		borderRadius: '6px'
	}
} as const;

/** Form controls for dehorning date, optional method, and notes. */
export function DehorningFields({
	dehornedOn,
	method,
	notes,
	onDehornedOnChange,
	onMethodChange,
	onNotesChange
}: DehorningFieldsProps) {
	return (
		<Stack spacing={2}>
			<Stack
				direction={{ xs: 'column', sm: 'row' }}
				spacing={2}
			>
				<TextField
					label="Fecha de descorne"
					type="date"
					size="small"
					variant="filled"
					fullWidth
					required
					value={dehornedOn}
					onChange={(e) => onDehornedOnChange(e.target.value)}
					InputLabelProps={{ shrink: true }}
					InputProps={{ disableUnderline: true }}
					sx={filledSx}
				/>
				<TextField
					select
					label="Método (opcional)"
					size="small"
					variant="filled"
					fullWidth
					value={method}
					onChange={(e) => onMethodChange(e.target.value as DehorningMethod | '')}
					InputProps={{ disableUnderline: true }}
					sx={filledSx}
				>
					<MenuItem value="">Sin especificar</MenuItem>
					{Object.entries(DEHORNING_METHOD_LABELS).map(([key, label]) => (
						<MenuItem
							key={key}
							value={key}
						>
							{label}
						</MenuItem>
					))}
				</TextField>
			</Stack>

			<TextField
				label="Observaciones (opcional)"
				size="small"
				variant="filled"
				fullWidth
				multiline
				minRows={2}
				maxRows={3}
				value={notes}
				onChange={(e) => onNotesChange(e.target.value)}
				placeholder="Ej: Desbotone en manga, sin complicaciones"
				inputProps={{ maxLength: 500 }}
				InputProps={{ disableUnderline: true }}
				sx={filledSx}
			/>
		</Stack>
	);
}
