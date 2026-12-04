import { Paper, Stack, TextField, Typography } from '@mui/material';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';

/** What only whoever moved the animals knows: when, who, and anything worth saying. */
export interface TransferFacts {
	/** YYYY-MM-DD, never in the future. */
	movementDate: string;
	employeeId: number | null;
	responsable: string;
	observations: string;
}

interface ActivityTransferFactsCardProps {
	facts: TransferFacts;
	today: string;
	onChange: (patch: Partial<TransferFacts>) => void;
}

const fieldSx = { '& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px' } } as const;

/** "4. El hecho": a registered transfer already happened; the day it did is part of the record. */
export default function ActivityTransferFactsCard({ facts, today, onChange }: ActivityTransferFactsCardProps) {
	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Typography sx={sectionTitleSx}>4. El hecho</Typography>
			<Stack
				spacing={1.5}
				sx={{ mt: 1.5 }}
			>
				<TextField
					type="date"
					label="Fecha del movimiento"
					variant="filled"
					fullWidth
					size="small"
					value={facts.movementDate}
					onChange={(e) => onChange({ movementDate: e.target.value })}
					helperText="El día en que se movieron los animales. Puede ser anterior a hoy."
					inputProps={{ max: today }}
					InputLabelProps={{ shrink: true }}
					InputProps={{ disableUnderline: true }}
					sx={fieldSx}
				/>
				<EmployeeAssigneeSelect
					size="small"
					label="Responsable (opcional)"
					value={facts.employeeId}
					onChange={(employeeId) => onChange({ employeeId, responsable: '' })}
				/>
				<TextField
					label="Observaciones"
					variant="filled"
					fullWidth
					size="small"
					multiline
					minRows={2}
					value={facts.observations}
					onChange={(e) => onChange({ observations: e.target.value })}
					inputProps={{ maxLength: 500 }}
					InputProps={{ disableUnderline: true }}
					sx={fieldSx}
				/>
			</Stack>
		</Paper>
	);
}
