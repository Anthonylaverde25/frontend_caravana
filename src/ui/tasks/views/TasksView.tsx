import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useSearchParams } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import { useCompany } from '@/contexts/CompanyContext';
import HomeViewHeader from '@/ui/home/components/HomeViewHeader';
import { headerActionCellsContainerSx, primaryHeaderActionCellSx } from '@/ui/home/components/headerActionCellSx';
import { useDeleteTask, useTasks, useToggleTaskStatus } from '@/features/tasks/hooks/useTasks';
import type { CompanyTask, TaskUrgency } from '@/features/tasks/types';
import DeleteTaskConfirmDialog from '../components/DeleteTaskConfirmDialog';
import ShareTaskWhatsAppDialog from '../components/ShareTaskWhatsAppDialog';
import TaskDialog from '../components/TaskDialog';
import TasksAssigneeFilterBar from '../components/TasksAssigneeFilterBar';
import TasksGrid from '../components/TasksGrid';
import TasksScopeTabs from '../components/TasksScopeTabs';
import {
	filterTasksByScope,
	isCompletedTask,
	isPendingTask,
	isScheduledTodayOrOverdue,
	isUrgentTask,
	localTodayIso,
	matchesTaskAssigneeFilter,
	type TaskAssigneeFilter,
	type TaskScopeFilter,
	URGENCY_OPTIONS
} from '../components/taskFormat';
import { canCreateTask, type TaskActor } from '../components/taskPermissions';

const ALL = '';
const EMPTY_FILTERS = {};

/**
 * "Tareas": the company's to-dos, recorded here, via the global toolbar drawer, by the assistant
 * or by an MCP client. Shares HomeViewHeader with XIMON and Dashboard.
 */
export default function TasksView() {
	const [searchParams, setSearchParams] = useSearchParams();
	const { enqueueSnackbar } = useSnackbar();
	const { activeCompanyId, activeEmployeeId, companies } = useCompany();
	const activeRole = companies.find((c) => c.id === activeCompanyId)?.role ?? null;
	const actor: TaskActor = useMemo(
		() => ({ role: activeRole, employeeId: activeEmployeeId }),
		[activeRole, activeEmployeeId]
	);
	const allowCreate = canCreateTask(actor);

	const [scope, setScope] = useState<TaskScopeFilter>('pending');
	const [assigneeFilter, setAssigneeFilter] = useState<TaskAssigneeFilter>('ALL');
	const [urgencyFilter, setUrgencyFilter] = useState<TaskUrgency | undefined>(undefined);
	const [editing, setEditing] = useState<CompanyTask | null>(null);
	const [dialogOpen, setDialogOpen] = useState(false);
	const [deleting, setDeleting] = useState<CompanyTask | null>(null);
	const [notifying, setNotifying] = useState<CompanyTask | null>(null);

	const { data: tasks = [], isLoading, isError } = useTasks(EMPTY_FILTERS);
	const toggleStatus = useToggleTaskStatus();
	const deleteTask = useDeleteTask();

	useEffect(() => {
		if (searchParams.get('new') !== '1') return;
		if (allowCreate) {
			setEditing(null);
			setDialogOpen(true);
		}
		const next = new URLSearchParams(searchParams);
		next.delete('new');
		setSearchParams(next, { replace: true });
	}, [searchParams, setSearchParams, allowCreate]);

	const today = localTodayIso();

	// Apply urgency + assignee filters first so scope tab counts reflect the active person/urgency slice.
	const baseFiltered = useMemo(
		() =>
			tasks.filter((task) => {
				if (urgencyFilter && task.urgency !== urgencyFilter) return false;
				return matchesTaskAssigneeFilter(task, assigneeFilter, activeEmployeeId);
			}),
		[tasks, urgencyFilter, assigneeFilter, activeEmployeeId]
	);

	const scopeCounts = useMemo<Record<TaskScopeFilter, number>>(
		() => ({
			pending: baseFiltered.filter(isPendingTask).length,
			urgent: baseFiltered.filter(isUrgentTask).length,
			today: baseFiltered.filter((task) => isScheduledTodayOrOverdue(task, today)).length,
			completed: baseFiltered.filter(isCompletedTask).length
		}),
		[baseFiltered, today]
	);

	// Assignee pill counts computed on the active scope + urgency slice (same pattern as OrdersToExecuteView).
	const scopeAndUrgencyTasks = useMemo(
		() =>
			filterTasksByScope(tasks, scope, today).filter((task) =>
				urgencyFilter ? task.urgency === urgencyFilter : true
			),
		[tasks, scope, today, urgencyFilter]
	);

	const assigneeCounts = useMemo(
		() => ({
			all: scopeAndUrgencyTasks.length,
			mine:
				activeEmployeeId === null
					? 0
					: scopeAndUrgencyTasks.filter((t) => t.assignee?.id === activeEmployeeId).length,
			unassigned: scopeAndUrgencyTasks.filter((t) => t.assignee === null).length
		}),
		[scopeAndUrgencyTasks, activeEmployeeId]
	);

	const visibleTasks = useMemo(
		() => filterTasksByScope(baseFiltered, scope, today),
		[baseFiltered, scope, today]
	);

	const handleScopeChange = (nextScope: TaskScopeFilter) => {
		setScope(nextScope);
		if (nextScope === 'urgent' && urgencyFilter === 'not_urgent') {
			setUrgencyFilter(undefined);
		}
	};

	const open = (task: CompanyTask | null) => {
		setEditing(task);
		setDialogOpen(true);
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

	return (
		<ViewLayout
			showHeader={false}
			className="p-0 sm:p-0"
		>
			<HomeViewHeader
				center={
					<TasksScopeTabs
						scope={scope}
						counts={scopeCounts}
						onChange={handleScopeChange}
					/>
				}
				actions={
					allowCreate ? (
						<Box sx={headerActionCellsContainerSx}>
							<Button
								size="small"
								variant="text"
								onClick={() => open(null)}
								startIcon={<FuseSvgIcon size={16}>heroicons-outline:plus-circle</FuseSvgIcon>}
								sx={primaryHeaderActionCellSx}
							>
								Nueva tarea
							</Button>
						</Box>
					) : undefined
				}
			/>

			<Box
				component="main"
				sx={{ p: { xs: 2, sm: 3 } }}
			>
				<Stack
					spacing={1.5}
					sx={{ mb: 2 }}
				>
					<Box
						sx={{
							display: 'flex',
							flexWrap: 'wrap',
							alignItems: 'center',
							justifyContent: 'space-between',
							gap: 1.5
						}}
					>
						<Box>
							<Typography
								variant="h6"
								sx={{ fontWeight: 600, lineHeight: 1.2, fontSize: 'section' }}
							>
								Tareas
							</Typography>
							<Typography
								variant="caption"
								color="text.secondary"
							>
								Qué hay que hacer, con qué urgencia, quién lo hace y para cuándo.
							</Typography>
						</Box>

						<TextField
							select
							size="small"
							variant="outlined"
							value={urgencyFilter ?? ALL}
							onChange={(e) => {
								const nextUrgency = (e.target.value || undefined) as TaskUrgency | undefined;
								setUrgencyFilter(nextUrgency);
								if (nextUrgency === 'not_urgent' && scope === 'urgent') {
									setScope('pending');
								}
							}}
							SelectProps={{ displayEmpty: true }}
							sx={{
								minWidth: 175,
								'& .MuiOutlinedInput-root': {
									height: 32,
									borderRadius: '8px',
									fontSize: 'support'
								}
							}}
						>
							<MenuItem value={ALL}>
								<em>Todas las urgencias</em>
							</MenuItem>
							{URGENCY_OPTIONS.map((option) => (
								<MenuItem
									key={option.value}
									value={option.value}
								>
									{option.label}
								</MenuItem>
							))}
						</TextField>
					</Box>

					<TasksAssigneeFilterBar
						value={assigneeFilter}
						onChange={setAssigneeFilter}
						activeEmployeeId={activeEmployeeId}
						counts={assigneeCounts}
					/>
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
						tasks={visibleTasks}
						actor={actor}
						togglingId={toggleStatus.isPending ? toggleStatus.variables?.id ?? null : null}
						onToggleStatus={(task) => void handleToggleStatus(task)}
						onEdit={open}
						onDelete={setDeleting}
						onNotifyWhatsApp={setNotifying}
					/>
				)}
			</Box>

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
		</ViewLayout>
	);
}
