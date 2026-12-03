import type { ReproductiveEvent } from './ReproductiveHistory';

export type DatasheetExportFormat = 'pdf' | 'csv' | 'print';

export interface DatasheetCompany {
	id: number;
	name: string | null;
	cuit: string | null;
	renspa: string | null;
}

export interface DatasheetPermissions {
	can_view_weights: boolean;
	can_view_health: boolean;
	can_view_breeding: boolean;
}

export interface DatasheetDeathInfo {
	date: string;
	cause: string | null;
	observations: string | null;
}

export interface DatasheetExitInfo {
	date: string;
	order_code: string | null;
	order_id: number | null;
}

export interface DatasheetCastrationInfo {
	status: string | null;
	status_label: string | null;
	date: string | null;
	method: string | null;
}

export interface DatasheetDehorningInfo {
	status: string | null;
	status_label: string | null;
	date: string | null;
	method: string | null;
	method_label?: string | null;
	category_name?: string | null;
}

export interface DatasheetAnimal {
	id: number;
	identification: string | null;
	label: string;
	is_tagged: boolean;
	tagged_at: string | null;
	sex: 'M' | 'H' | string | null;
	teeth: number | null;
	breed: string | null;
	color: string | null;
	category_name: string | null;
	subcategory_name: string | null;
	batch_name: string | null;
	farm_name: string | null;
	provenance: string | Record<string, unknown> | unknown[] | null;
	provider_name: string | null;
	renspa: string | null;
	entry_date: string | null;
	entry_weight: number | null;
	current_weight: number | null;
	exit_weight: number | null;
	is_operational: boolean;
	is_dead: boolean;
	death: DatasheetDeathInfo | null;
	exit: DatasheetExitInfo | null;
	castration: DatasheetCastrationInfo | null;
	dehorning?: DatasheetDehorningInfo | null;
}

export interface DatasheetWeightSummary {
	entry_weight: number | null;
	current_weight: number | null;
	total_gain_kg: number | null;
	adpv_kg_day: number | null;
	days_tracked: number | null;
	total_weighings: number;
}

export interface DatasheetWeightRecord {
	id: number;
	date: string;
	weight: number;
	diff_prev: number | null;
	weighing_type: string | null;
	method: string | null;
	shrunk_condition: string | null;
	shrink_pct: number | null;
	affects_adpv: boolean;
	notes: string | null;
}

export interface DatasheetWeightsSection {
	allowed: boolean;
	summary: DatasheetWeightSummary | null;
	records: DatasheetWeightRecord[];
}

export type DatasheetSireRef = string | { id?: number; identification: string; is_confirmed?: boolean };

export interface DatasheetActiveGestation {
	service_start_date: string | null;
	estimated_calving_date: string | null;
	gestation_months: number | null;
	calving_overdue: boolean | number | null;
	sires: DatasheetSireRef[];
}

export interface DatasheetGestationHistoryItem {
	id: number;
	status: string | null;
	service_start_date: string | null;
	diagnosis_date: string | null;
	estimated_calving_date: string | null;
	calving_date: string | null;
	outcome: string | null;
	sires: DatasheetSireRef[];
	notes: string | null;
}

export interface DatasheetBullEvaluation {
	id: number;
	date: string | null;
	result: string | null;
	scrotal_circumference: number | null;
	notes: string | null;
}

export interface DatasheetReproductionSection {
	allowed: boolean;
	is_breeding_eligible: boolean | null;
	exclusion_reason: string | null;
	reproductive_status: string | null;
	physiological_state: string | { code?: string; label?: string } | null;
	stillborn_count: number;
	last_stillborn_date: string | null;
	active_gestation: DatasheetActiveGestation | null;
	gestations_history: DatasheetGestationHistoryItem[];
	/** Services with their verdict and pregnancies with how they ended, newest first. */
	reproductive_history?: ReproductiveEvent[];
	bull_evaluations: DatasheetBullEvaluation[];
}

export interface DatasheetBodyConditionRecord {
	id: number;
	date: string;
	score: number | string;
	notes: string | null;
}

export interface DatasheetDiagnosisRecord {
	id: number;
	date: string;
	diagnosis: string | null;
	severity: string | null;
	treatment: string | null;
	veterinarian: string | null;
	notes: string | null;
}

export interface DatasheetHealthSection {
	allowed: boolean;
	body_conditions: DatasheetBodyConditionRecord[];
	diagnoses: DatasheetDiagnosisRecord[];
}

export interface DatasheetParentRef {
	id: number;
	identification: string | null;
	breed: string | null;
}

export interface DatasheetOffspringItem {
	id: number;
	identification: string | null;
	sex: string | null;
	birth_date: string | null;
	category: string | null;
}

export interface DatasheetLineageSection {
	birth_date: string | null;
	is_nursing: boolean | null;
	mother: DatasheetParentRef | null;
	father: DatasheetParentRef | null;
	offspring: DatasheetOffspringItem[];
}

export interface DatasheetMovementRecord {
	id: number;
	date: string;
	type: string;
	from_batch: string | null;
	to_batch: string | null;
	from_renspa: string | null;
	to_renspa: string | null;
	observations: string | null;
}

export interface DatasheetCategoryChangeRecord {
	id: number;
	date: string;
	from_category: string | null;
	to_category: string | null;
	cause: string | null;
	source: string | null;
	notes: string | null;
}

export interface DatasheetTraceabilitySection {
	movements: DatasheetMovementRecord[];
	category_changes: DatasheetCategoryChangeRecord[];
}

/**
 * Full animal technical datasheet payload returned by GET /caravans/{id}/datasheet.
 */
export interface CaravanDatasheet {
	generated_at: string;
	company: DatasheetCompany;
	permissions: DatasheetPermissions;
	animal: DatasheetAnimal;
	weights: DatasheetWeightsSection;
	reproduction: DatasheetReproductionSection;
	health: DatasheetHealthSection;
	lineage: DatasheetLineageSection;
	traceability: DatasheetTraceabilitySection;
}
