import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import SegmentedFilter from '@/components/segmented-filter/SegmentedFilter';
import { useEmployeeOptions } from '@/features/tasks/hooks/useTasks';
import type { TaskAssigneeFilter } from './taskFormat';

interface TasksAssigneeFilterBarProps {
	value: TaskAssigneeFilter;
	onChange: (value: TaskAssigneeFilter) => void;
	activeEmployeeId: number | null;
	counts: {
		all: number;
		mine: number;
		unassigned: number;
	};
}

const ALL_EMPLOYEES = '';

/**
 * Responsibility filter bar for /tasks mirroring PendingOrdersAssigneeFilterBar:
 * segmented pills for Todas, Mis tareas (when linked to an employee), Sin asignar, plus staff selector.
 */
export function TasksAssigneeFilterBar({
	value,
	onChange,
	activeEmployeeId,
	counts
}: TasksAssigneeFilterBarProps) {
	const { data: employees = [] } = useEmployeeOptions();

	const pills: { id: 'ALL' | 'MINE' | 'UNASSIGNED'; label: string; count: number }[] = [
		{ id: 'ALL', label: 'Todas', count: counts.all },
		...(activeEmployeeId !== null ? [{ id: 'MINE' as const, label: 'Mis tareas', count: counts.mine }] : []),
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
							fontSize: '0.78rem'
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
}

export default TasksAssigneeFilterBar;
