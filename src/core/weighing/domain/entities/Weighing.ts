import type { OrderNotificationRef, OrderStaffRef } from '@/components/orders/OrderResponsibilityCard';

/** Why an animal was put on the scale. Mirrors App\Core\Enums\WeighingTypeCode. */
export type WeighingTypeCode =
	| 'BIRTH'
	| 'WEANING'
	| 'CONTROL'
	| 'BATCH_CONTROL'
	| 'BATCH_AVERAGE'
	| 'PRE_SERVICE'
	| 'PREGNANCY_CHECK'
	| 'ENTRY'
	| 'EXIT'
	| 'EMERGENCY';

export type WeighingMethod = 'INDIVIDUAL' | 'AVERAGE' | 'PORTABLE_FIELD' | 'ESTIMATED';

export type ShrunkCondition = 'FULL_WEIGHT' | 'SHRUNK_12H' | 'CALCULATED';

export type WeighingSource =
	| 'MANUAL'
	| 'WEIGHING_ORDER'
	| 'WEANING'
	| 'ACTIVITY_CHANGE'
	| 'ENTRY'
	| 'BIRTH'
	| 'IMPORT'
	| 'EXIT_ORDER'
	| 'AI';

export interface WeighingType {
	id: number;
	code: WeighingTypeCode;
	name: string;
	description: string | null;
	affects_adpv: boolean;
	default_method: WeighingMethod;
	default_shrunk_condition: ShrunkCondition;
	/** Can be measured on one animal (everything but a batch weighing). */
	allows_individual: boolean;
	/** A weighing of a batch: a cage re-weighing or a general average. */
	allows_group: boolean;
	/** What is written down when weighing a batch for this purpose. Null: not a batch weighing. */
	batch_entry: BatchWeighingEntry | null;
	display_order: number;
	is_system: boolean;
	is_active: boolean;
}

/** One entry of the weight history of an animal, as returned by GET /caravans/{id}/weights. */
export interface CaravanWeightRecord {
	id: number;
	caravan_id: number;
	weight: number;
	current: boolean;
	weighing_date: string;
	weighing_time: string | null;
	weighing_type: WeighingTypeCode;
	weighing_type_name: string;
	affects_adpv: boolean;
	method: WeighingMethod;
	shrunk_condition: ShrunkCondition;
	shrink_pct: number | null;
	source: WeighingSource;
	notes: string | null;
	created_at: string | null;
}

export interface RecordCaravanWeightPayload {
	weight: number;
	weighing_date: string;
	weighing_time?: string | null;
	weighing_type?: WeighingTypeCode;
	method?: WeighingMethod;
	shrunk_condition?: ShrunkCondition;
	shrink_pct?: number | null;
	notes?: string;
}

export const WEIGHING_METHOD_LABELS: Record<WeighingMethod, string> = {
	INDIVIDUAL: 'Individual (manga)',
	AVERAGE: 'Promedio (jaula / camión)',
	PORTABLE_FIELD: 'Balanza portátil',
	ESTIMATED: 'Estimado (cinta)'
};

export const SHRUNK_CONDITION_LABELS: Record<ShrunkCondition, string> = {
	FULL_WEIGHT: 'Peso lleno',
	SHRUNK_12H: 'Desbaste 12 h',
	CALCULATED: 'Desbaste calculado'
};

/** Methods that describe one animal on a scale. An average only exists as a batch weighing. */
export const INDIVIDUAL_WEIGHING_METHODS: WeighingMethod[] = ['INDIVIDUAL', 'PORTABLE_FIELD', 'ESTIMATED'];

/** One load of a cage or truck scale; a null category stands for the animals without one. */
/**
 * The sex a row covers. Only a category of both sexes (Ternero) splits: males and females wean at
 * different weights. Absent (or null) means the whole category, both sexes together.
 */
export type WeighingRowSex = 'M' | 'H';

export interface CageGroupInput {
	category_id: number | null;
	sex?: WeighingRowSex | null;
	head_count: number;
	gross_weight: number;
	tare_weight: number;
}

/** What the operator wrote down: each cage load, or the average of each category weighed. */
export type BatchWeighingEntry = 'LOADS' | 'BY_CATEGORY';

/** The average per head of one category; a null category stands for the animals without one. */
export interface CategoryAverageInput {
	category_id: number | null;
	sex?: WeighingRowSex | null;
	head_count: number;
	average_weight: number;
}

export interface RegisterBatchWeighingPayload {
	batch_id: number;
	weighing_type: WeighingTypeCode;
	weighing_date: string;
	weighing_time?: string | null;
	shrunk_condition: ShrunkCondition;
	shrink_pct?: number | null;
	responsable?: string | null;
	employee_id?: number | null;
	completed_by_employee_id?: number | null;
	observations?: string | null;
	entry: BatchWeighingEntry;
	/** BY_CATEGORY only. */
	averages?: CategoryAverageInput[];
	/** LOADS only. */
	groups?: CageGroupInput[];
}

/** A paddock weighing: each average and each cage names the batches it covers (several = weighed together). */
export interface PaddockCategoryAverageInput extends CategoryAverageInput {
	batch_ids: number[];
}

export interface PaddockCageGroupInput extends CageGroupInput {
	batch_ids: number[];
}

export interface RegisterPaddockWeighingPayload
	extends Omit<RegisterBatchWeighingPayload, 'batch_id' | 'averages' | 'groups'> {
	averages?: PaddockCategoryAverageInput[];
	groups?: PaddockCageGroupInput[];
}

/**
 * GET /paddocks/{id}/weighing-composition: one category of one batch grazing the paddock today, one
 * row per sex for a category of both sexes.
 */
export interface PaddockWeighingCompositionRow {
	batch_id: number;
	batch_name: string;
	category_id: number | null;
	category_name: string | null;
	sex: WeighingRowSex | null;
	heads: number;
	weighed: number;
	average_kg: number | null;
}

export interface WeighingOrderGroup extends CageGroupInput {
	batch_id: number | null;
	batch_name: string | null;
	category_name: string | null;
	sequence: number;
	net_weight: number;
	average_weight: number;
}

export interface WeighingOrderCategoryAverage extends CategoryAverageInput {
	batch_id: number | null;
	batch_name: string | null;
	weighed_together: boolean;
	category_name: string | null;
	/** "Ternero · machos", or the category name when the row covers both sexes. */
	label: string;
}

export interface WeighingOrderHistoryMetadata {
	action?: 'assignee_changed' | 'whatsapp_notified' | string;
	from_employee_id?: number | null;
	from_name?: string | null;
	to_employee_id?: number | null;
	to_name?: string | null;
	employee_id?: number;
	employee_name?: string;
}

export interface WeighingOrderHistoryEntry {
	id: number;
	from_status: string | null;
	to_status: string;
	action_user: { id: number; name: string | null } | null;
	notes: string | null;
	metadata: WeighingOrderHistoryMetadata | null;
	created_at: string | null;
}

export interface WeighingOrder {
	id: number;
	code: string;
	status: string;
	status_label: string;
	is_open: boolean;
	is_editable: boolean;
	kind: 'PLANNED' | 'REGISTERED';
	mode: 'INDIVIDUAL' | 'GROUP';
	weighing_type: WeighingTypeCode;
	weighing_type_name: string;
	batch_id: number | null;
	batch_name: string | null;
	/** A paddock weighing: every batch of the paddock in one pass. */
	paddock_id: number | null;
	paddock_name: string | null;
	shrunk_condition: ShrunkCondition;
	shrink_pct: number | null;
	weighing_date: string;
	weighing_time: string | null;
	planned_head_count: number;
	weighed_count: number;
	total_heads: number;
	total_net_weight: number;
	average_weight: number | null;
	/** AVERAGE: an order registered with one average for the whole batch, no longer accepted. */
	entry: BatchWeighingEntry | 'AVERAGE' | null;
	groups: WeighingOrderGroup[];
	category_averages: WeighingOrderCategoryAverage[];
	responsable: string | null;
	assignee: OrderStaffRef | null;
	completed_by: OrderStaffRef | null;
	last_notified: OrderNotificationRef | null;
	can_share_whatsapp: boolean;
	observations: string | null;
	history?: WeighingOrderHistoryEntry[];
	created_at: string | null;
}
