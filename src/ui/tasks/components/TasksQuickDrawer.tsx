import { useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Drawer from '@mui/material/Drawer';
import { alpha, useTheme } from '@mui/material/styles';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useCompany } from '@/contexts/CompanyContext';
import { useDeleteTask, useTasks, useToggleTaskStatus } from '@/features/tasks/hooks/useTasks';
import type { CompanyTask } from '@/features/tasks/types';
import { TASKS_ROUTE } from '@/ui/ximon/ximonRoutes';
import DeleteTaskConfirmDialog from './DeleteTaskConfirmDialog';
import ShareTaskWhatsAppDialog from './ShareTaskWhatsAppDialog';
import TaskDialog from './TaskDialog';
import TasksDrawerHeader from './drawer/TasksDrawerHeader';
import TasksQuickList from './drawer/TasksQuickList';
import {
	filterTasksByScope,
	isActionableTask,
	isCompletedTask,
	isPendingTask,
	isScheduledTodayOrOverdue,
	isUrgentTask,
	localTodayIso,
	type TaskScopeFilter
} from './taskFormat';
import { canCreateTask, type TaskActor } from './taskPermissions';

export interface TasksQuickDrawerProps {
	open: boolean;
	onClose: () => void;
}

type DrawerOwnerMode = 'mine' | 'company';

const EMPTY_FILTERS = {};

/**
 * Global slide-over Tasks drawer launched from the top toolbar (or Alt+T).
 * Supports "Mis tareas" vs "Empresa" toggle, 1-click completion, quick creation, and deletion.
 */
export function TasksQuickDrawer({ open, onClose }: TasksQuickDrawerProps) {
	const navigate = useNavigate();
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const accent = isDark ? '#60a5fa' : '#0a6ed1';
	const { enqueueSnackbar } = useSnackbar();
	const { activeCompanyId, activeEmployeeId, companies } = useCompany();

	const activeRole = companies.find((c) => c.id === activeCompanyId)?.role ?? null;
	const actor: TaskActor = useMemo(
		() => ({ role: activeRole, employeeId: activeEmployeeId }),
		[activeRole, activeEmployeeId]
	);
	const allowCreate = canCreateTask(actor);
	const defaultOwnerMode: DrawerOwnerMode =
		activeEmployeeId !== null && activeRole === 'FOREMAN' ? 'mine' : 'company';
	const [ownerChoice, setOwnerChoice] = useState<{ companyId: number | null; mode: DrawerOwnerMode } | null>(null);
	const [scope, setScope] = useState<TaskScopeFilter>('pending');
	const [editing, setEditing] = useState<CompanyTask | null>(null);
	const [dialogOpen, setDialogOpen] = useState(false);
	const [deleting, setDeleting] = useState<CompanyTask | null>(null);
	const [notifying, setNotifying] = useState<CompanyTask | null>(null);

	const { data: tasks = [], isLoading, isError } = useTasks(EMPTY_FILTERS);
	const toggleStatus = useToggleTaskStatus();
	const deleteTask = useDeleteTask();

	const effectiveOwnerMode: DrawerOwnerMode =
		activeEmployeeId === null
			? 'company'
			: ownerChoice?.companyId === activeCompanyId
				? ownerChoice.mode
				: defaultOwnerMode;
	const today = localTodayIso();

	const ownerCounts = useMemo(
		() => ({
			mine:
				activeEmployeeId === null
					? 0
					: tasks.filter((t) => isPendingTask(t) && t.assignee?.id === activeEmployeeId).length,
			company: tasks.filter(isPendingTask).length
		}),
		[tasks, activeEmployeeId]
	);

	const ownerTasks = useMemo(
		() =>
			effectiveOwnerMode === 'mine' && activeEmployeeId !== null
				? tasks.filter((t) => t.assignee?.id === activeEmployeeId)
				: tasks,
		[tasks, effectiveOwnerMode, activeEmployeeId]
	);

	const counts = useMemo(
		() => ({
			pending: ownerTasks.filter(isPendingTask).length,
			urgent: ownerTasks.filter(isUrgentTask).length,
			today: ownerTasks.filter((t) => isScheduledTodayOrOverdue(t, today)).length,
			completed: ownerTasks.filter(isCompletedTask).length,
			actionable: ownerTasks.filter((t) => isActionableTask(t, today)).length
		}),
		[ownerTasks, today]
	);

	const visibleTasks = useMemo(() => filterTasksByScope(ownerTasks, scope, today), [ownerTasks, scope, today]);

	const openDialog = (task: CompanyTask | null) => {
		setEditing(task);
		setDialogOpen(true);
	};

	const openFullView = () => {
		navigate(TASKS_ROUTE);
		onClose();
	};

	const handleToggleStatus = async (task: CompanyTask) => {
		const nextStatus = isCompletedTask(task) ? 'pending' : 'completed';
		try {
			await toggleStatus.mutateAsync({ id: task.id, status: nextStatus });
			enqueueSnackbar(nextStatus === 'completed' ? 'Tarea marcada como terminada.' : 'Tarea reabierta.', {
				variant: 'success'
			});
		} catch {
			enqueueSnackbar('No se pudo actualizar el estado de la tarea.', { variant: 'error' });
		}
	};

	const handleConfirmDelete = async () => {
		if (!deleting) return;
		try {
			await deleteTask.mutateAsync(deleting.id);
			enqueueSnackbar('Tarea eliminada.', { variant: 'info' });
			setDeleting(null);
		} catch {
			enqueueSnackbar('No se pudo eliminar la tarea.', { variant: 'error' });
		}
	};

	const scopeOptions: { id: TaskScopeFilter; label: string; count: number }[] = [
		{ id: 'pending', label: 'Pendientes', count: counts.pending },
		{ id: 'urgent', label: 'Urgentes', count: counts.urgent },
		{ id: 'today', label: 'Hoy', count: counts.today },
		{ id: 'completed', label: 'Terminadas', count: counts.completed }
	];

	return (
		<>
			<Drawer
				anchor="right"
				open={open}
				onClose={onClose}
				PaperProps={{
					sx: {
						width: { xs: '100%', sm: 420 },
						display: 'flex',
						flexDirection: 'column',
						boxShadow: 8,
						bgcolor: 'background.paper'
					}
				}}
			>
				<TasksDrawerHeader
					pendingCount={counts.pending}
					actionableCount={counts.actionable}
					onOpenFullView={openFullView}
					onClose={onClose}
				/>

				<Box
					sx={{
						px: 2.5,
						py: 1.5,
						display: 'flex',
						flexDirection: 'column',
						gap: 1.25,
						borderBottom: 1,
						borderColor: 'divider',
						flexShrink: 0
					}}
				>
					{allowCreate && (
						<Button
							fullWidth
							variant="contained"
							size="small"
							startIcon={<FuseSvgIcon size={18}>heroicons-outline:plus-circle</FuseSvgIcon>}
							onClick={() => openDialog(null)}
							sx={{
								bgcolor: 'primary.main',
								color: 'primary.contrastText',
								borderRadius: '6px',
								py: 0.9,
								fontWeight: 700,
								textTransform: 'none',
								boxShadow: 'none',
								'&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' }
							}}
						>
							Nueva tarea
						</Button>
					)}

					{activeEmployeeId !== null && (
						<Box
							sx={{
								display: 'grid',
								gridTemplateColumns: '1fr 1fr',
								gap: 0.5,
								p: 0.35,
								borderRadius: '8px',
								border: '1px solid',
								borderColor: 'divider',
								bgcolor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc'
							}}
						>
							{(
								[
									{ id: 'mine' as const, label: `Mis tareas (${ownerCounts.mine})` },
									{ id: 'company' as const, label: `Empresa (${ownerCounts.company})` }
								] as const
							).map((option) => {
								const selected = effectiveOwnerMode === option.id;
								return (
									<Button
										key={option.id}
										size="small"
										onClick={() => setOwnerChoice({ companyId: activeCompanyId, mode: option.id })}
										sx={{
											minWidth: 0,
											height: 28,
											borderRadius: '6px',
											fontSize: '0.74rem',
											fontWeight: selected ? 700 : 500,
											textTransform: 'none',
											color: selected ? accent : 'text.secondary',
											bgcolor: selected ? alpha(accent, 0.12) : 'transparent',
											'&:hover': {
												bgcolor: selected ? alpha(accent, 0.16) : 'action.hover'
											}
										}}
									>
										{option.label}
									</Button>
								);
							})}
						</Box>
					)}

					<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
						{scopeOptions.map((option) => {
							const active = scope === option.id;

							return (
								<Chip
									key={option.id}
									size="small"
									clickable
									label={`${option.label} (${option.count})`}
									color={active ? 'primary' : 'default'}
									variant={active ? 'filled' : 'outlined'}
									onClick={() => setScope(option.id)}
									sx={{
										fontSize: '0.73rem',
										fontWeight: active ? 700 : 500,
										borderRadius: '6px'
									}}
								/>
							);
						})}
					</Box>
				</Box>

				<Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
					{isLoading ? (
						<CircularProgress
							size={26}
							sx={{ display: 'block', mx: 'auto', my: 6 }}
						/>
					) : isError ? (
						<Box sx={{ p: 2.5 }}>
							<Alert severity="error">No se pudieron cargar las tareas.</Alert>
						</Box>
					) : (
						<TasksQuickList
							tasks={visibleTasks}
							actor={actor}
							scope={scope}
							togglingId={toggleStatus.isPending ? toggleStatus.variables?.id ?? null : null}
							onToggleStatus={(task) => void handleToggleStatus(task)}
							onEdit={openDialog}
							onDelete={setDeleting}
							onNotifyWhatsApp={setNotifying}
						/>
					)}
				</Box>
			</Drawer>

			<TaskDialog
				open={dialogOpen}
				task={editing}
				onCreatedAndNotify={setNotifying}
				onClose={() => setDialogOpen(false)}
			/>

			<ShareTaskWhatsAppDialog
				task={notifying}
				onClose={() => setNotifying(null)}
			/>

			<DeleteTaskConfirmDialog
				task={deleting}
				pending={deleteTask.isPending}
				onClose={() => setDeleting(null)}
				onConfirm={() => void handleConfirmDelete()}
			/>
		</>
	);
}

export default TasksQuickDrawer;
