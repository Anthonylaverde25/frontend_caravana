import type { CompanyTask } from '@/features/tasks/types';

export interface TaskActor {
	role: string | null;
	employeeId: number | null;
}

/** Mirrors backend TaskAccessPolicy: OWNER and ADMIN manage all company tasks. */
export const canManageAllTasks = (actor: TaskActor): boolean =>
	actor.role === 'OWNER' || actor.role === 'ADMIN';

/** OWNER/ADMIN create tasks for anyone; FOREMAN creates tasks assigned only to themselves. */
export const canCreateTask = (actor: TaskActor): boolean =>
	canManageAllTasks(actor) || (actor.role === 'FOREMAN' && actor.employeeId !== null);

/** When true, TaskDialog locks the assignee selector to the signed-in foreman. */
export const isAssigneeLockedToSelf = (actor: TaskActor): boolean =>
	actor.role === 'FOREMAN' && actor.employeeId !== null;

/** OWNER/ADMIN can complete/reopen any task; FOREMAN only their own assigned tasks. */
export const canToggleTaskStatus = (actor: TaskActor, task: Pick<CompanyTask, 'assignee'>): boolean =>
	canManageAllTasks(actor) ||
	(actor.role === 'FOREMAN' && actor.employeeId !== null && task.assignee?.id === actor.employeeId);

/** Only OWNER/ADMIN can edit task fields (text, urgency, schedule, assignee). */
export const canEditTask = (actor: TaskActor): boolean => canManageAllTasks(actor);

/** Only OWNER/ADMIN can delete tasks. */
export const canDeleteTask = (actor: TaskActor): boolean => canManageAllTasks(actor);

/** Human-readable tooltip shown when the completion checkbox is disabled for the current actor. */
export const toggleDisabledReason = (task: Pick<CompanyTask, 'assignee'>): string =>
	task.assignee
		? `Solo ${task.assignee.name} o un administrador puede completar o reabrir esta tarea.`
		: 'Solo un dueño o administrador puede completar o reabrir una tarea sin asignar.';
