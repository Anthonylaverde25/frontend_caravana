import React from 'react';
import { MenuItem, Stack, TextField } from '@mui/material';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import { WEANING_TYPE_LABELS, WEANING_TYPES, type WeaningOrder, type WeaningType } from '@/features/weaning-orders/types';

export function executionBlocker(order: WeaningOrder | null, pending: WeaningOrder['animals']): string | null {
	if (!order) return null;
	if (pending.some((a) => a.destination_key === null)) {
		return 'Hay crías sin lote de destete: se deciden en la manga. Ejecutá la orden escaneando su planilla DEST-01.';
	}
	const incompleteBatch = order.destinations.some(
		(d) =>
			!d.stays_in_place &&
			d.target_batch_id === null &&
			d.resolved_batch_id === null &&
			d.is_confined === null
	);

	return incompleteBatch
		? 'Un lote de destete nuevo no tiene declarado si es corral o pastura. Completalo escaneando la planilla.'
		: null;
}

interface ExecuteWeaningOrderHeaderProps {
	date: string;
	maxDate: string;
	onDateChange: (value: string) => void;
	askType: boolean;
	weaningType: WeaningType | '';
	onWeaningTypeChange: (value: WeaningType | '') => void;
	completedBy: number | null;
	onCompletedByChange: (employeeId: number | null) => void;
	disabled?: boolean;
}

const filledInputProps = { disableUnderline: true, sx: { borderRadius: '6px', bgcolor: 'action.hover' } } as const;

/**
 * Top inputs of the execute-weaning modal: weaning date, optional chute-decided weaning type,
 * and the staff member who completed the work in the field (shift handover support).
 */
export const ExecuteWeaningOrderHeader: React.FC<ExecuteWeaningOrderHeaderProps> = ({
	date,
	maxDate,
	onDateChange,
	askType,
	weaningType,
	onWeaningTypeChange,
	completedBy,
	onCompletedByChange,
	disabled = false
}) => (
	<Stack spacing={1.5}>
		<Stack
			direction={{ xs: 'column', sm: 'row' }}
			spacing={2}
		>
			<TextField
				label="Fecha del destete"
				type="date"
				variant="filled"
				value={date}
				disabled={disabled}
				onChange={(e) => onDateChange(e.target.value)}
				inputProps={{ max: maxDate }}
				helperText="El día en que se desmadraron las crías. No puede ser futura ni anterior a la emisión."
				InputLabelProps={{ shrink: true }}
				InputProps={filledInputProps}
				sx={{ flex: 1 }}
			/>
			{askType && (
				<TextField
					select
					label="Tipo de destete"
					variant="filled"
					value={weaningType}
					disabled={disabled}
					onChange={(e) => onWeaningTypeChange(e.target.value as WeaningType | '')}
					helperText="La orden lo dejó para la manga: cómo se destetaron."
					InputProps={filledInputProps}
					sx={{ flex: 1 }}
				>
					{WEANING_TYPES.map((type) => (
						<MenuItem
							key={type}
							value={type}
						>
							{WEANING_TYPE_LABELS[type]}
						</MenuItem>
					))}
				</TextField>
			)}
		</Stack>
		<EmployeeAssigneeSelect
			size="small"
			label="Completada en campo por (opcional)"
			emptyLabel="Sin indicar"
			value={completedBy}
			disabled={disabled}
			onChange={onCompletedByChange}
		/>
	</Stack>
);

export default ExecuteWeaningOrderHeader;
