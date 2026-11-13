import { useState } from 'react';
import { Alert, Box, Button, CircularProgress, MenuItem, Stack, TextField } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import { useEmployeeOptions, useTasks } from '@/features/tasks/hooks/useTasks';
import type { CompanyTask, TaskFilters, TaskUrgency } from '@/features/tasks/types';
import TasksGrid from '../components/TasksGrid';
import TaskDialog from '../components/TaskDialog';
import { URGENCY_OPTIONS } from '../components/taskFormat';

const ALL = '';
const filterSx = { minWidth: 200, '& .MuiInputBase-root': { bgcolor: 'action.hover' } };
/** An empty filter still shows "Todas" / "Todos" instead of a blank box. */
const filterProps = { SelectProps: { displayEmpty: true }, InputLabelProps: { shrink: true } };

/**
 * "Tareas": the company's to-dos, recorded here, by the assistant or by an MCP client, each one
 * optionally scheduled for an employee and a day.
 */
export default function TasksView() {
	const [filters, setFilters] = useState<TaskFilters>({});
	const [editing, setEditing] = useState<CompanyTask | null>(null);
	const [dialogOpen, setDialogOpen] = useState(false);
	const { data: tasks = [], isLoading, isError } = useTasks(filters);
	const { data: employees = [] } = useEmployeeOptions();

	const open = (task: CompanyTask | null) => {
		setEditing(task);
		setDialogOpen(true);
	};

	return (
		<ViewLayout
			title="Tareas"
			subtitle="Qué hay que hacer, con qué urgencia, quién lo hace y para cuándo."
			actions={
				<Button
					variant="contained"
					startIcon={<FuseSvgIcon size={20}>heroicons-outline:plus-circle</FuseSvgIcon>}
					onClick={() => open(null)}
					sx={{
						bgcolor: 'primary.main',
						borderRadius: '6px',
						px: 3,
						fontWeight: 700,
						textTransform: 'none',
						boxShadow: 'none',
						'&:hover': { bgcolor: 'primary.dark' }
					}}
				>
					Nueva tarea
				</Button>
			}
		>
			<Box
				component="main"
				sx={{ p: { xs: 2, sm: 3 } }}
			>
				<Stack
					direction={{ xs: 'column', sm: 'row' }}
					spacing={2}
					sx={{ mb: 2 }}
				>
					<TextField
						select
						size="small"
						variant="filled"
						label="Urgencia"
						value={filters.urgency ?? ALL}
						onChange={(e) =>
							setFilters((f) => ({ ...f, urgency: (e.target.value || undefined) as TaskUrgency | undefined }))
						}
						sx={filterSx}
						{...filterProps}
					>
						<MenuItem value={ALL}>Todas</MenuItem>
						{URGENCY_OPTIONS.map((option) => (
							<MenuItem
								key={option.value}
								value={option.value}
							>
								{option.label}
							</MenuItem>
						))}
					</TextField>
					<TextField
						select
						size="small"
						variant="filled"
						label="Responsable"
						value={filters.employee_id ?? ALL}
						onChange={(e) =>
							setFilters((f) => ({ ...f, employee_id: e.target.value ? Number(e.target.value) : undefined }))
						}
						sx={filterSx}
						{...filterProps}
					>
						<MenuItem value={ALL}>Todos</MenuItem>
						{employees.map((employee) => (
							<MenuItem
								key={employee.id}
								value={employee.id}
							>
								{employee.name}
							</MenuItem>
						))}
					</TextField>
				</Stack>
				{isLoading ? (
					<CircularProgress
						size={28}
						sx={{ display: 'block', mx: 'auto', my: 6 }}
					/>
				) : isError ? (
					<Alert severity="error">No se pudieron cargar las tareas.</Alert>
				) : (
					<TasksGrid
						tasks={tasks}
						onEdit={open}
					/>
				)}
			</Box>
			<TaskDialog
				open={dialogOpen}
				task={editing}
				onClose={() => setDialogOpen(false)}
			/>
		</ViewLayout>
	);
}
