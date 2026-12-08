export type TaskUrgency = 'not_urgent' | 'urgent' | 'very_urgent';

export type TaskStatus = 'pending' | 'completed';

/** A to-do of the active company, optionally scheduled for an employee and a day. */
export interface CompanyTask {
	id: number;
	description: string;
	urgency: TaskUrgency;
	status: TaskStatus;
	providers: { id: number; name: string }[];
	assignee: { id: number; name: string } | null;
	/** YYYY-MM-DD */
	scheduled_for: string | null;
	completed_at: string | null;
	notified_employee: { id: number; name: string } | null;
	notified_at: string | null;
	created_at: string | null;
	updated_at: string | null;
}

export interface TaskWhatsAppSharePayload {
	task_id: number;
	employee: {
		id: number;
		name: string;
		phone: string;
	};
	whatsapp_phone: string;
	message: string;
	whatsapp_url: string;
}

export interface TaskFilters {
	status?: TaskStatus;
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
