export type TaskUrgency = 'not_urgent' | 'urgent' | 'very_urgent';

/** A to-do of the active company, optionally scheduled for an employee and a day. */
export interface CompanyTask {
	id: number;
	description: string;
	urgency: TaskUrgency;
	providers: { id: number; name: string }[];
	assignee: { id: number; name: string } | null;
	/** YYYY-MM-DD */
	scheduled_for: string | null;
	created_at: string | null;
	updated_at: string | null;
}

export interface TaskFilters {
	urgency?: TaskUrgency;
	employee_id?: number;
}

export interface TaskPayload {
	description: string;
	urgency: TaskUrgency;
	employee_id: number | null;
	scheduled_for: string | null;
}

export interface EmployeeOption {
	id: number;
	name: string;
}
