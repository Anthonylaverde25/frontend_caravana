import { useEffect, useMemo, useState } from 'react';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import { useTheme } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useCompany } from '@/contexts/CompanyContext';
import { useContrastTheme } from '@/contexts/ContrastThemeContext';
import { useTasks } from '@/features/tasks/hooks/useTasks';
import { getContrastSurface, isColorDark } from '@/utils/colorUtils';
import TasksQuickDrawer from '@/ui/tasks/components/TasksQuickDrawer';
import { isActionableTask, isOverdueTask, localTodayIso } from '@/ui/tasks/components/taskFormat';

export interface TasksToolbarButtonProps {
	className?: string;
}

const EMPTY_FILTERS = {};

/**
 * Global toolbar trigger for TasksQuickDrawer (Alt+T).
 * Surfaces a badge only for pending urgent / today / overdue tasks:
 * - FOREMAN (linked to an employee): counts their own actionable pending tasks.
 * - OWNER / ADMIN / unlinked: counts company-wide actionable pending tasks.
 */
export function TasksToolbarButton({ className = '' }: TasksToolbarButtonProps) {
	const [drawerOpen, setDrawerOpen] = useState(false);
	const theme = useTheme();
	const { settings: contrastSettings } = useContrastTheme();
	const { activeCompanyId, activeEmployeeId, companies } = useCompany();
	const { data: tasks = [] } = useTasks(EMPTY_FILTERS);

	const activeRole = companies.find((c) => c.id === activeCompanyId)?.role ?? null;
	const focusOwnTasks = activeRole === 'FOREMAN' && activeEmployeeId !== null;

	const isHeaderDark =
		contrastSettings.enabled && contrastSettings.headerBg
			? isColorDark(contrastSettings.headerBg)
			: theme.palette.mode === 'dark';
	const surface = getContrastSurface(isHeaderDark, drawerOpen);

	const { badgeCount, mineActionableCount, companyActionableCount, hasCritical } = useMemo(() => {
		const today = localTodayIso();
		const companyActionable = tasks.filter((task) => isActionableTask(task, today));
		const mineActionable =
			activeEmployeeId !== null
				? companyActionable.filter((task) => task.assignee?.id === activeEmployeeId)
				: [];
		const scoped = focusOwnTasks ? mineActionable : companyActionable;
		const critical = scoped.some((task) => task.urgency === 'very_urgent' || isOverdueTask(task, today));

		return {
			badgeCount: scoped.length,
			mineActionableCount: mineActionable.length,
			companyActionableCount: companyActionable.length,
			hasCritical: critical
		};
	}, [tasks, activeEmployeeId, focusOwnTasks]);

	// Global keyboard shortcut: Alt+T toggles the quick tasks drawer
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.code === 'KeyT') {
				e.preventDefault();
				setDrawerOpen((prev) => !prev);
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, []);

	const tooltipTitle = (() => {
		if (companyActionableCount === 0) return 'Tareas rápidas (Alt+T)';
		if (activeEmployeeId !== null) {
			return `Tareas rápidas (Alt+T) · ${mineActionableCount} tuya${mineActionableCount === 1 ? '' : 's'} · ${companyActionableCount} de la empresa`;
		}
		return `Tareas rápidas (Alt+T) · ${companyActionableCount} urgente${companyActionableCount === 1 ? '' : 's'} / hoy`;
	})();

	return (
		<>
			<Tooltip
				title={tooltipTitle}
				placement="bottom"
			>
				<IconButton
					id="toolbar-tasks-btn"
					onClick={() => setDrawerOpen(true)}
					size="small"
					aria-label="Tareas rápidas"
					className={className}
					sx={{
						width: 34,
						height: 34,
						borderRadius: '8px',
						color: 'inherit',
						border: `1px solid ${surface.border}`,
						backgroundColor: surface.bg,
						boxShadow: surface.shadow,
						transition: 'all 0.15s ease-in-out',
						'&:hover': {
							borderColor: surface.hoverBorder,
							backgroundColor: surface.hoverBg
						}
					}}
				>
					<Badge
						badgeContent={badgeCount}
						max={99}
						color={hasCritical ? 'error' : 'warning'}
						invisible={badgeCount === 0}
						sx={{
							'& .MuiBadge-badge': {
								fontSize: '0.62rem',
								height: 15,
								minWidth: 15,
								padding: '0 4px',
								top: -2,
								right: -2
							}
						}}
					>
						<FuseSvgIcon size={18}>heroicons-outline:check-circle</FuseSvgIcon>
					</Badge>
				</IconButton>
			</Tooltip>

			<TasksQuickDrawer
				open={drawerOpen}
				onClose={() => setDrawerOpen(false)}
			/>
		</>
	);
}

export default TasksToolbarButton;
