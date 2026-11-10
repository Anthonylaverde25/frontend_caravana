/** The backend CastrationStatus enum; null for a female. */
export type CastrationStatus = 'INTACT' | 'CASTRATED' | 'NOT_RECORDED';

export type CastrationMethod = 'RUBBER_RING' | 'BURDIZZO' | 'SURGICAL' | 'OTHER';

export const CASTRATION_METHOD_LABELS: Record<CastrationMethod, string> = {
	RUBBER_RING: 'Goma / elastrador',
	BURDIZZO: 'Burdizzo / pinza',
	SURGICAL: 'Cuchillo / quirúrgico',
	OTHER: 'Otro'
};

export const CASTRATION_STATUS_LABELS: Record<CastrationStatus, string> = {
	INTACT: 'Entero',
	CASTRATED: 'Castrado',
	NOT_RECORDED: 'Sin dato'
};

export interface CastrationRecord {
	id: number;
	castrated_on: string;
	method: CastrationMethod | null;
	method_label: string | null;
	notes: string | null;
	from_category_id: number;
	from_category_name: string | null;
	voided_at: string | null;
	void_reason: string | null;
	registered_by: { id: number; name: string } | null;
}

export interface CastrationCandidate {
	id: number;
	identification: string;
	visual_tag: string | null;
	category_id: number;
	category_code: string;
	category_name: string;
	birth_date: string | null;
	age_months: number | null;
	preselected: boolean;
	blocked_by: string | null;
	target_category_options: { id: number; code: string; name: string }[];
	default_target_category_id: number | null;
}

export interface CastrationCandidates {
	candidates: CastrationCandidate[];
	steer_age_limit_months: number;
}

export interface RegisterCastrationItemPayload {
	caravan_id: number;
	target_category_id?: number | null;
	target_category_code?: string;
}

export interface RegisterCastrationPayload {
	castrated_on: string;
	method?: CastrationMethod | null;
	notes?: string | null;
	items: RegisterCastrationItemPayload[];
}

/** One row of the caravan's category history (CategoryChangeResource). */
export interface CategoryChange {
	id: number;
	caravan_id: number;
	from_category_id: number | null;
	from_category_code: string | null;
	from_category_name: string | null;
	from_subcategory_id: number | null;
	from_subcategory_name: string | null;
	to_category_id: number | null;
	to_category_code: string | null;
	to_category_name: string | null;
	to_subcategory_id: number | null;
	to_subcategory_name: string | null;
	cause: string;
	cause_label: string;
	occurred_on: string;
	source_type: string | null;
	source_label: string | null;
	source_id: number | null;
	notes: string | null;
	registered_by_user_id: number | null;
	registered_by_user_name: string | null;
	created_at: string | null;
}
