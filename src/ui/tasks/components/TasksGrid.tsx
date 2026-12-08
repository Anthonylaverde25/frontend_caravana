import { Box, Checkbox, Chip, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography } from '@mui/material';
import { SheetGrid } from 'src/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from 'src/components/sheet-grid/SheetGridEmptyRow';
import { SheetGridStatusCell } from 'src/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import RowActionsMenu, { type RowAction } from '@/ui/items/components/settings/RowActionsMenu';
import type { CompanyTask } from '@/features/tasks/types';
import { formatDay, isCompletedTask, isOverdueTask, localTodayIso, urgencyOf } from './taskFormat';
import {
	canDeleteTask,
	canEditTask,
	canToggleTaskStatus,
	type TaskActor,
	toggleDisabledReason
} from './taskPermissions';

interface TasksGridProps {
	tasks: CompanyTask[];
	actor: TaskActor;
	togglingId?: number | null;
	onToggleStatus: (task: CompanyTask) => void;
	onEdit: (task: CompanyTask) => void;
	onDelete: (task: CompanyTask) => void;
}

const COLUMNS = 6;

/** One row per task, pending & most urgent first, enforcing assignee/role permissions on actions. */
export default function TasksGrid({ tasks, actor, togglingId, onToggleStatus, onEdit, onDelete }: TasksGridProps) {
	const { headSx, indexSx, textCellSx } = useGridCellStyles();
	const today = localTodayIso();
	const allowEdit = canEditTask(actor);
	const allowDelete = canDeleteTask(actor);

	return (
		<SheetGrid
			minWidth={860}
			maxHeight={{ xs: 560, lg: 'calc(100vh - 300px)' }}
		>
			<TableHead>
				<TableRow>
					<TableCell sx={{ ...indexSx, width: 48 }}>✓</TableCell>
					<TableCell sx={headSx}>Tarea</TableCell>
					<TableCell sx={{ ...headSx, width: 130 }}>Urgencia</TableCell>
					<TableCell sx={{ ...headSx, width: 200 }}>Responsable</TableCell>
					<TableCell sx={{ ...headSx, width: 150 }}>Programada</TableCell>
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{tasks.length === 0 && <SheetGridEmptyRow colSpan={COLUMNS}>Sin tareas.</SheetGridEmptyRow>}
				{tasks.map((task) => {
					const urgency = urgencyOf(task.urgency);
					const completed = isCompletedTask(task);
					const overdue = isOverdueTask(task, today);
					const isToggling = togglingId === task.id;
					const allowToggle = canToggleTaskStatus(actor, task);
					const checkboxTooltip = allowToggle
						? completed
							? 'Reabrir tarea'
							: 'Marcar como terminada'
						: toggleDisabledReason(task);

					const actions: RowAction[] = [
						...(allowToggle
							? [
									{
										label: completed ? 'Reabrir tarea' : 'Marcar como terminada',
										onClick: () => onToggleStatus(task),
										disabled: isToggling
									}
								]
							: []),
						...(allowEdit ? [{ label: 'Editar', onClick: () => onEdit(task) }] : []),
						...(allowDelete ? [{ label: 'Eliminar', onClick: () => onDelete(task) }] : [])
					];

					return (
						<TableRow
							key={task.id}
							hover
							sx={{ opacity: completed ? 0.68 : 1 }}
						>
							<TableCell sx={{ ...indexSx, p: 0 }}>
								<Tooltip title={checkboxTooltip}>
									<span>
										<Checkbox
											size="small"
											checked={completed}
											disabled={!allowToggle || isToggling}
											onChange={() => onToggleStatus(task)}
											inputProps={{ 'aria-label': checkboxTooltip }}
										/>
									</span>
								</Tooltip>
							</TableCell>
							<TableCell
								sx={{
									...textCellSx,
									whiteSpace: 'pre-line',
									textDecoration: completed ? 'line-through' : 'none',
									color: completed ? 'text.secondary' : 'text.primary'
								}}
							>
								{task.description}
							</TableCell>
							<TableCell sx={textCellSx}>
								<Chip
									size="small"
									variant="outlined"
									color={completed ? 'default' : urgency.color}
									label={urgency.label}
									sx={{ height: 20, fontSize: '0.7rem' }}
								/>
							</TableCell>
							<TableCell sx={{ ...textCellSx, color: task.assignee ? 'text.primary' : 'text.secondary' }}>
								{task.assignee?.name ?? 'Sin asignar'}
							</TableCell>
							<TableCell sx={textCellSx}>
								<Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
									<Typography
										component="span"
										variant="body2"
										sx={{
											fontSize: 'inherit',
											color: overdue ? 'error.main' : 'inherit',
											fontWeight: overdue ? 600 : 400
										}}
									>
										{formatDay(task.scheduled_for)}
									</Typography>
									{completed && task.completed_at && (
										<Typography
											component="span"
											variant="caption"
											color="success.main"
											sx={{ fontSize: '0.68rem', lineHeight: 1.1 }}
										>
											Terminada {formatDay(task.completed_at)}
										</Typography>
									)}
								</Box>
							</TableCell>
							<SheetGridStatusCell>
								{actions.length > 0 ? <RowActionsMenu actions={actions} /> : null}
							</SheetGridStatusCell>
						</TableRow>
					);
				})}
			</TableBody>
		</SheetGrid>
	);
}
