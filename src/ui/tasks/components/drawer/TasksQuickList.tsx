import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { CompanyTask } from '@/features/tasks/types';
import {
	formatDay,
	isCompletedTask,
	isOverdueTask,
	isScheduledTodayOrOverdue,
	localTodayIso,
	type TaskScopeFilter,
	urgencyOf
} from '../taskFormat';
import {
	canDeleteTask,
	canEditTask,
	canNotifyTaskWhatsApp,
	canToggleTaskStatus,
	type TaskActor,
	toggleDisabledReason
} from '../taskPermissions';

interface TasksQuickListProps {
	tasks: CompanyTask[];
	actor: TaskActor;
	scope: TaskScopeFilter;
	togglingId?: number | null;
	onToggleStatus: (task: CompanyTask) => void;
	onEdit: (task: CompanyTask) => void;
	onDelete: (task: CompanyTask) => void;
	onNotifyWhatsApp: (task: CompanyTask) => void;
}

const EMPTY_MESSAGES: Record<TaskScopeFilter, string> = {
	pending: 'No hay tareas pendientes.',
	urgent: 'No hay tareas urgentes pendientes.',
	today: 'No hay tareas pendientes para hoy.',
	completed: 'Todavía no hay tareas terminadas.'
};

/** Compact scannable list of company tasks for the slide-over quick drawer with role-aware controls. */
export function TasksQuickList({
	tasks,
	actor,
	scope,
	togglingId,
	onToggleStatus,
	onEdit,
	onDelete,
	onNotifyWhatsApp
}: TasksQuickListProps) {
	const today = localTodayIso();
	const allowEdit = canEditTask(actor);
	const allowDelete = canDeleteTask(actor);
	const allowNotify = canNotifyTaskWhatsApp(actor);

	if (tasks.length === 0) {
		return (
			<Box
				sx={{
					py: 6,
					px: 3,
					textAlign: 'center',
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					gap: 1
				}}
			>
				<FuseSvgIcon
					size={32}
					sx={{ color: 'text.disabled' }}
				>
					heroicons-outline:clipboard-document-check
				</FuseSvgIcon>
				<Typography
					variant="body2"
					color="text.secondary"
				>
					{EMPTY_MESSAGES[scope]}
				</Typography>
			</Box>
		);
	}

	return (
		<Box sx={{ display: 'flex', flexDirection: 'column' }}>
			{tasks.map((task) => {
				const urgency = urgencyOf(task.urgency);
				const completed = isCompletedTask(task);
				const overdue = isOverdueTask(task, today);
				const dueToday = !overdue && isScheduledTodayOrOverdue(task, today);
				const isToggling = togglingId === task.id;
				const allowToggle = canToggleTaskStatus(actor, task);
				const checkboxTooltip = allowToggle
					? completed
						? 'Reabrir tarea'
						: 'Marcar como terminada'
					: toggleDisabledReason(task);

				const dayLabel = completed && task.completed_at
					? `Terminada · ${formatDay(task.completed_at)}`
					: task.scheduled_for
						? overdue
							? `Vencida · ${formatDay(task.scheduled_for)}`
							: dueToday
								? 'Hoy'
								: formatDay(task.scheduled_for)
						: 'Sin fecha';

				const body = (
					<>
						<Typography
							variant="body2"
							sx={{
								fontWeight: 500,
								color: completed ? 'text.secondary' : 'text.primary',
								textDecoration: completed ? 'line-through' : 'none',
								lineHeight: 1.4,
								whiteSpace: 'pre-line',
								display: '-webkit-box',
								WebkitLineClamp: 3,
								WebkitBoxOrient: 'vertical',
								overflow: 'hidden'
							}}
						>
							{task.description}
						</Typography>

						<Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.75 }}>
							<Chip
								size="small"
								variant="outlined"
								color={completed ? 'default' : urgency.color}
								label={urgency.label}
								sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600 }}
							/>

							<Box
								sx={{
									display: 'inline-flex',
									alignItems: 'center',
									gap: 0.4,
									color: task.assignee ? 'text.secondary' : 'text.disabled'
								}}
							>
								<FuseSvgIcon size={13}>heroicons-outline:user</FuseSvgIcon>
								<Typography
									variant="caption"
									sx={{ fontSize: '0.72rem' }}
								>
									{task.assignee?.name ?? 'Sin asignar'}
								</Typography>
							</Box>

							<Box
								sx={{
									display: 'inline-flex',
									alignItems: 'center',
									gap: 0.4,
									color: completed
										? 'success.main'
										: overdue
											? 'error.main'
											: dueToday
												? 'warning.main'
												: 'text.secondary'
								}}
							>
								<FuseSvgIcon size={13}>
									{completed ? 'heroicons-outline:check-circle' : 'heroicons-outline:calendar'}
								</FuseSvgIcon>
								<Typography
									variant="caption"
									sx={{
										fontSize: '0.72rem',
										fontWeight: overdue || dueToday ? 600 : 400
									}}
								>
									{dayLabel}
								</Typography>
							</Box>
							{task.notified_at && (
								<Box
									sx={{
										display: 'inline-flex',
										alignItems: 'center',
										gap: 0.35,
										color: 'success.main'
									}}
								>
									<FuseSvgIcon size={12}>heroicons-outline:chat-bubble-left-ellipsis</FuseSvgIcon>
									<Typography
										variant="caption"
										sx={{ fontSize: '0.7rem' }}
									>
										Avisado
									</Typography>
								</Box>
							)}
						</Box>
					</>
				);

				return (
					<Box
						key={task.id}
						sx={{
							display: 'flex',
							alignItems: 'flex-start',
							gap: 0.75,
							px: 1.5,
							py: 1.25,
							borderBottom: 1,
							borderColor: 'divider',
							opacity: completed ? 0.68 : 1,
							transition: 'background-color 0.12s ease',
							'&:hover': {
								bgcolor: (theme) => alpha(theme.palette.action.hover, 0.7)
							}
						}}
					>
						<Tooltip title={checkboxTooltip}>
							<span>
								<Checkbox
									size="small"
									checked={completed}
									disabled={!allowToggle || isToggling}
									onChange={() => onToggleStatus(task)}
									inputProps={{ 'aria-label': checkboxTooltip }}
									sx={{ p: 0.5, mt: -0.1 }}
								/>
							</span>
						</Tooltip>

						{allowEdit ? (
							<ButtonBase
								onClick={() => onEdit(task)}
								sx={{
									minWidth: 0,
									flex: 1,
									textAlign: 'left',
									alignItems: 'flex-start',
									flexDirection: 'column',
									gap: 0.75,
									borderRadius: '4px',
									py: 0.25,
									px: 0.5
								}}
							>
								{body}
							</ButtonBase>
						) : (
							<Box
								sx={{
									minWidth: 0,
									flex: 1,
									display: 'flex',
									flexDirection: 'column',
									gap: 0.75,
									py: 0.25,
									px: 0.5
								}}
							>
								{body}
							</Box>
						)}

						<Box sx={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0, mt: -0.1 }}>
							{allowNotify && !completed && (
								<Tooltip title="Notificar por WhatsApp">
									<IconButton
										size="small"
										onClick={() => onNotifyWhatsApp(task)}
										aria-label="Notificar por WhatsApp"
										sx={{
											color: task.notified_at ? 'success.main' : 'text.disabled',
											'&:hover': { color: 'success.main' }
										}}
									>
										<FuseSvgIcon size={16}>heroicons-outline:chat-bubble-left-ellipsis</FuseSvgIcon>
									</IconButton>
								</Tooltip>
							)}
							{allowDelete && (
								<Tooltip title="Eliminar tarea">
									<IconButton
										size="small"
										onClick={() => onDelete(task)}
										aria-label="Eliminar tarea"
										sx={{
											color: 'text.disabled',
											'&:hover': { color: 'error.main' }
										}}
									>
										<FuseSvgIcon size={16}>heroicons-outline:trash</FuseSvgIcon>
									</IconButton>
								</Tooltip>
							)}
						</Box>
					</Box>
				);
			})}
		</Box>
	);
}

export default TasksQuickList;
