import React from 'react';
import { Paper, Stack, TextField, Typography } from '@mui/material';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import type { WeaningFormHeader, WeaningFormMode } from '../../hooks/useWeaningOrderForm';
import { filledInputProps, sectionTitleSx } from '../form/formStyles';

interface WeaningWhenWhoSectionProps {
	mode: WeaningFormMode;
	hasSourceOrder: boolean;
	maxDate: string;
	header: WeaningFormHeader;
	onField: <K extends keyof WeaningFormHeader>(field: K, value: WeaningFormHeader[K]) => void;
}

/**
 * "3. Cuándo y quién" section of the weaning start dialog: planned/actual date, staff assignment
 * via `EmployeeAssigneeSelect`, completion handover staff when registering, and observations.
 */
export const WeaningWhenWhoSection: React.FC<WeaningWhenWhoSectionProps> = ({
	mode,
	hasSourceOrder,
	maxDate,
	header,
	onField
}) => (
	<Paper
		variant="outlined"
		sx={{ p: 2, borderRadius: '8px' }}
	>
		<Typography sx={sectionTitleSx}>3. Cuándo y quién</Typography>
		<Stack
			spacing={1.5}
			sx={{ mt: 1.5 }}
		>
			<TextField
				label={mode === 'register' ? 'Fecha en que se destetó' : 'Fecha planificada'}
				type="date"
				variant="filled"
				fullWidth
				value={header.weaningDate}
				onChange={(e) => onField('weaningDate', e.target.value)}
				inputProps={mode === 'register' ? { max: maxDate } : undefined}
				InputLabelProps={{ shrink: true }}
				InputProps={filledInputProps}
			/>

			{!hasSourceOrder && (
				<EmployeeAssigneeSelect
					label="Responsable (opcional)"
					value={header.employeeId}
					helperText={
						header.employeeId == null && header.responsable.trim()
							? `Texto anterior: "${header.responsable.trim()}" (elegí un miembro del personal para vincularlo)`
							: undefined
					}
					onChange={(id) => onField('employeeId', id)}
				/>
			)}

			{mode === 'register' && (
				<EmployeeAssigneeSelect
					label="Completada en campo por (opcional)"
					emptyLabel="Sin indicar"
					value={header.completedByEmployeeId}
					onChange={(id) => onField('completedByEmployeeId', id)}
				/>
			)}

			<TextField
				label="Observaciones"
				variant="filled"
				multiline
				minRows={2}
				value={header.observations}
				onChange={(e) => onField('observations', e.target.value)}
				InputProps={filledInputProps}
			/>
		</Stack>
	</Paper>
);

export default WeaningWhenWhoSection;
