import type { CompanyTask, TaskUrgency } from '@/features/tasks/types';

export type TaskScopeFilter = 'pending' | 'urgent' | 'today' | 'completed';

/** Mirrors PendingOrdersAssigneeFilter: all, my tasks, unassigned, or a specific employee id. */
export type TaskAssigneeFilter = 'ALL' | 'MINE' | 'UNASSIGNED' | number;

export const URGENCY_OPTIONS: { value: TaskUrgency; label: string; color: 'default' | 'warning' | 'error' }[] = [
	{ value: 'not_urgent', label: 'No urgente', color: 'default' },
	{ value: 'urgent', label: 'Urgente', color: 'warning' },
	{ value: 'very_urgent', label: 'Muy urgente', color: 'error' }
];

export const urgencyOf = (value: TaskUrgency) => URGENCY_OPTIONS.find((o) => o.value === value) ?? URGENCY_OPTIONS[0];

/** Local calendar date as YYYY-MM-DD (avoids UTC shift around midnight). */
export const localTodayIso = (): string => {
	const now = new Date();
	const y = now.getFullYear();
	const m = String(now.getMonth() + 1).padStart(2, '0');
	const d = String(now.getDate()).padStart(2, '0');
	return `${y}-${m}-${d}`;
};

export const isCompletedTask = (task: Pick<CompanyTask, 'status'>): boolean => task.status === 'completed';

export const isPendingTask = (task: Pick<CompanyTask, 'status'>): boolean => task.status !== 'completed';

export const isUrgentTask = (task: Pick<CompanyTask, 'urgency' | 'status'>): boolean =>
	isPendingTask(task) && (task.urgency === 'urgent' || task.urgency === 'very_urgent');

export const isScheduledTodayOrOverdue = (
	task: Pick<CompanyTask, 'scheduled_for' | 'status'>,
	today: string = localTodayIso()
): boolean => isPendingTask(task) && Boolean(task.scheduled_for && task.scheduled_for.slice(0, 10) <= today);

export const isOverdueTask = (
	task: Pick<CompanyTask, 'scheduled_for' | 'status'>,
	today: string = localTodayIso()
): boolean => isPendingTask(task) && Boolean(task.scheduled_for && task.scheduled_for.slice(0, 10) < today);

/** Pending tasks surfaced in the global toolbar badge: urgent or scheduled for today / overdue. */
export const isActionableTask = (
	task: Pick<CompanyTask, 'urgency' | 'scheduled_for' | 'status'>,
	today: string = localTodayIso()
): boolean => isPendingTask(task) && (isUrgentTask(task) || isScheduledTodayOrOverdue(task, today));

export const matchesTaskAssigneeFilter = (
	task: Pick<CompanyTask, 'assignee'>,
	filter: TaskAssigneeFilter,
	activeEmployeeId: number | null
): boolean => {
	if (filter === 'ALL') return true;
	if (filter === 'MINE') return activeEmployeeId !== null && task.assignee?.id === activeEmployeeId;
	if (filter === 'UNASSIGNED') return task.assignee === null;
	return task.assignee?.id === filter;
};

export const filterTasksByScope = (
	tasks: CompanyTask[],
	scope: TaskScopeFilter,
	today: string = localTodayIso()
): CompanyTask[] => {
	if (scope === 'completed') return tasks.filter(isCompletedTask);
	if (scope === 'urgent') return tasks.filter(isUrgentTask);
	if (scope === 'today') return tasks.filter((task) => isScheduledTodayOrOverdue(task, today));
	return tasks.filter(isPendingTask);
};

/** 2026-11-20 → 20/11/2026 */
export const formatDay = (day: string | null) => (day ? day.slice(0, 10).split('-').reverse().join('/') : '—');
