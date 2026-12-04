import React from 'react';
import { MenuItem, TextField, type SxProps, type Theme } from '@mui/material';
import { useEmployeeOptions } from '@/features/employees/hooks/useEmployeeOptions';

const UNASSIGNED = '';

export interface EmployeeAssigneeSelectProps {
	value: number | null;
	onChange: (employeeId: number | null) => void;
	label?: string;
	emptyLabel?: string;
	helperText?: React.ReactNode;
	error?: boolean;
	disabled?: boolean;
	size?: 'small' | 'medium';
	sx?: SxProps<Theme>;
}

/**
 * Reusable company-staff selector for order assignment and completion handover.
 * Always offers an explicit unassigned option (`null`) so orders never block on staff selection.
 */
export const EmployeeAssigneeSelect: React.FC<EmployeeAssigneeSelectProps> = ({
	value,
	onChange,
	label = 'Responsable (opcional)',
	emptyLabel = 'Sin asignar',
	helperText,
	error = false,
	disabled = false,
	size = 'medium',
	sx
}) => {
	const { data: employees = [], isLoading } = useEmployeeOptions();

	return (
		<TextField
			select
			fullWidth
			variant="filled"
			size={size}
			label={label}
			value={value ?? UNASSIGNED}
			disabled={disabled || isLoading}
			error={error}
			helperText={helperText}
			onChange={(e) => onChange(e.target.value === UNASSIGNED ? null : Number(e.target.value))}
			SelectProps={{
				displayEmpty: true,
				MenuProps: { PaperProps: { sx: { maxHeight: 320 } }, sx: { zIndex: 10001 } }
			}}
			InputLabelProps={{ shrink: true }}
			sx={[
				{ '& .MuiFilledInput-root': { bgcolor: 'action.hover' } },
				...(Array.isArray(sx) ? sx : sx ? [sx] : [])
			]}
		>
			<MenuItem value={UNASSIGNED}>
				<em>{isLoading ? 'Cargando personal…' : emptyLabel}</em>
			</MenuItem>
			{employees.map((employee) => (
				<MenuItem
					key={employee.id}
					value={employee.id}
				>
					{employee.name}
				</MenuItem>
			))}
		</TextField>
	);
};

export default EmployeeAssigneeSelect;
