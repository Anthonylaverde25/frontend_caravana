/** Birth and weaning weights: taken at the event, or later within the company's scale. */
export type WeighingMilestone = 'BIRTH' | 'WEANING';

export type MilestoneWeighingStage = 'ON_TIME' | 'LATE' | 'CRITICAL' | 'LAST_WARNING' | 'EXPIRED';

/** What the operator may declare about a weighing that could not be done. */
export type WeighingIncidentType = 'SCALE_BROKEN' | 'NO_SCALE' | 'ANIMAL_NOT_WEIGHABLE' | 'OTHER';

export interface WeighingIncidentDeclaration {
	type: WeighingIncidentType;
	detail: string | null;
}

/** The company's scale for one milestone: the last day (counted from the event) of each stage. */
export interface MilestoneWeighingWindow {
	milestone: WeighingMilestone;
	on_time_days: number;
	late_days: number;
	critical_days: number;
	last_warning_days: number;
	/** Nacimiento / Destete; on reads only. */
	label?: string;
	/** The system's defaults; on reads only. */
	defaults?: Omit<MilestoneWeighingWindow, 'defaults' | 'label'>;
}

export interface PendingMilestoneCalf {
	caravan_id: number;
	identification: string;
	sex: 'M' | 'H' | null;
	milestone: WeighingMilestone;
	milestone_label: string;
	event_date: string;
	elapsed_days: number;
	stage: MilestoneWeighingStage;
	stage_label: string;
	/** Last day its weight still counts as the milestone weight. */
	weigh_by: string;
	days_left: number;
	order_code: string | null;
	weaning_order_id: number | null;
	birth_order_id: number | null;
	batch_id: number | null;
	batch_name: string | null;
	incident: {
		id: number;
		type: string;
		type_label: string;
		detail: string | null;
	} | null;
}

export interface PendingMilestoneWeighings {
	windows: MilestoneWeighingWindow[];
	counts: Partial<Record<WeighingMilestone, Partial<Record<MilestoneWeighingStage, number>>>>;
	calves: PendingMilestoneCalf[];
}

export interface PendingMilestoneFilter {
	milestone?: WeighingMilestone;
	weaningOrderId?: number;
	birthOrderId?: number;
}
