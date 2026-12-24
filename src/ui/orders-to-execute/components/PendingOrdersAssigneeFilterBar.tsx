import React from 'react';
import { Box, MenuItem, TextField } from '@mui/material';
import SegmentedFilter from '@/components/segmented-filter/SegmentedFilter';
import { useEmployeeOptions } from '@/features/employees/hooks/useEmployeeOptions';
import type { PendingOrdersAssigneeFilter } from '../pendingOrders';

interface PendingOrdersAssigneeFilterBarProps {
	value: PendingOrdersAssigneeFilter;
	onChange: (value: PendingOrdersAssigneeFilter) => void;
	activeEmployeeId: number | null;
	counts: {
		all: number;
		mine: number;
		unassigned: number;
	};
}

const ALL_EMPLOYEES = '';

/**
 * Responsibility filter bar for "Órdenes a ejecutar": quick segmented pills for all, my orders
 * (when the signed-in user is linked to a staff member), and unassigned, plus a staff selector.
 */
export const PendingOrdersAssigneeFilterBar: React.FC<PendingOrdersAssigneeFilterBarProps> = ({
	value,
	onChange,
	activeEmployeeId,
	counts
}) => {
	const { data: employees = [] } = useEmployeeOptions();

	const pills: { id: 'ALL' | 'MINE' | 'UNASSIGNED'; label: string; count: number }[] = [
		{ id: 'ALL', label: 'Todos', count: counts.all },
		...(activeEmployeeId !== null ? [{ id: 'MINE' as const, label: 'Mis órdenes', count: counts.mine }] : []),
		{ id: 'UNASSIGNED', label: 'Sin asignar', count: counts.unassigned }
	];

	const selectedEmployeeId = typeof value === 'number' ? value : ALL_EMPLOYEES;

	return (
		<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
			<SegmentedFilter<'ALL' | 'MINE' | 'UNASSIGNED'>
				options={pills}
				value={typeof value === 'number' ? null : value}
				onChange={onChange}
			/>

			{employees.length > 0 && (
				<TextField
					select
					size="small"
					variant="outlined"
					value={selectedEmployeeId}
					onChange={(e) => onChange(e.target.value === ALL_EMPLOYEES ? 'ALL' : Number(e.target.value))}
					SelectProps={{ displayEmpty: true }}
					sx={{
						minWidth: 190,
						'& .MuiOutlinedInput-root': {
							height: 32,
							borderRadius: '8px',
							fontSize: 'support'
						}
					}}
				>
					<MenuItem value={ALL_EMPLOYEES}>
						<em>Filtrar por personal…</em>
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
			)}
		</Box>
	);
};

export default PendingOrdersAssigneeFilterBar;
