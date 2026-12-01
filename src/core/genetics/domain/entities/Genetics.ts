/**
 * Canonical genetics & genealogy domain types matching the G1 backend contracts
 * (`GET /api/caravans/{id}/pedigree`, `/descendants`, `/genetics/kinship`,
 * `/genetics/mating-simulation`, `/genetics/inbreeding`).
 */

export type InbreedingRisk =
	| 'NONE'
	| 'VERY_LOW'
	| 'MODERATE'
	| 'HIGH'
	| 'CRITICAL'
	| 'UNKNOWN'
	| 'PENDING_PATERNITY';

export type VitalStatus = 'IN_HERD' | 'EXTERNAL' | 'DEAD' | 'EXITED';

export type PedigreeNodeType = 'CARAVAN' | 'SEMEN_SIRE' | 'UNKNOWN';

export type PedigreeLine = 'PATERNAL' | 'MATERNAL';

export type BloodlineBranch = 'PATERNAL' | 'MATERNAL' | 'BOTH';

export interface ParentRef {
	node_type: 'CARAVAN' | 'SEMEN_SIRE';
	id: number | null;
	semen_sire_id: number | null;
	identification: string | null;
	label: string;
}

export interface PedigreeAnimal {
	id: number;
	identification: string | null;
	label: string;
	is_tagged: boolean;
	sex: 'M' | 'H' | null;
	birth_date: string | null;
	breed: string | null;
	category: string | null;
	subcategory: string | null;
	status: VitalStatus;
	in_herd: boolean;
	death_date: string | null;
	exit_date: string | null;
	exit_order_code: string | null;
	batch_id: number | null;
	batch_name: string | null;
	farm_name: string | null;
}

export interface PedigreeAncestorNode {
	generation: number;
	position: string;
	parent_position: string | null;
	line: PedigreeLine;
	node_type: PedigreeNodeType;
	id: number | null;
	semen_sire_id: number | null;
	identification: string | null;
	label: string | null;
	is_tagged: boolean;
	sex: 'M' | 'H' | null;
	breed: string | null;
	category: string | null;
	birth_date: string | null;
	status: VitalStatus | null;
	in_herd: boolean;
	batch_id: number | null;
	batch_name: string | null;
	registry_code: string | null;
	stud_name: string | null;
	is_unknown: boolean;
}

export interface BloodlineLineSummary {
	depth_known: number;
	founder_label: string | null;
	founder_breed: string | null;
	path: string[];
}

export interface BloodlineFounder {
	node_type: 'CARAVAN' | 'SEMEN_SIRE';
	id: number | null;
	semen_sire_id: number | null;
	identification: string | null;
	label: string;
	sex: 'M' | 'H' | null;
	breed: string | null;
	status: VitalStatus | null;
	blood_share_pct: number;
	branch: BloodlineBranch;
	min_generation: number;
	paths_count: number;
}

export interface BreedCompositionItem {
	breed: string;
	pct: number;
}

export interface BreedComposition {
	method: string;
	known_pct: number;
	unknown_pct: number;
	breakdown: BreedCompositionItem[];
}

export interface PedigreeBloodline {
	sire_status: string;
	sire_identification_method: string | null;
	has_cross_company_parent: boolean;
	paternal_line: BloodlineLineSummary;
	maternal_line: BloodlineLineSummary;
	founders: BloodlineFounder[];
	known_blood_pct: number;
	unknown_origin_pct: number;
	breed_composition: BreedComposition;
}

export interface CommonAncestor {
	node_type: 'CARAVAN' | 'SEMEN_SIRE';
	id: number | null;
	semen_sire_id: number | null;
	identification: string | null;
	label: string;
	paternal_generations: number[];
	maternal_generations: number[];
	contribution: number;
}

export interface InbreedingInfo {
	f: number | null;
	risk: InbreedingRisk;
	risk_label: string;
	field_action: string;
	is_lower_bound: boolean;
	common_ancestors: CommonAncestor[];
}

export interface PedigreeCompleteness {
	by_generation: number[];
	known_by_generation: number[];
	possible_by_generation: number[];
	max_depth_known: number;
	index_5g: number;
}

export interface PendingPaternityCandidate {
	node_type: 'CARAVAN' | 'SEMEN_SIRE';
	id: number | null;
	semen_sire_id: number | null;
	identification: string | null;
	label: string;
	compatible_by_date: boolean;
	f: number | null;
	risk: InbreedingRisk;
	risk_label: string;
}

export interface PendingPaternityInfo {
	gestation_id: number;
	service_order_id: number | null;
	service_order_code: string | null;
	f_min: number | null;
	f_max: number | null;
	candidates: PendingPaternityCandidate[];
}

export interface PedigreeResponse {
	animal: PedigreeAnimal;
	ancestors: PedigreeAncestorNode[];
	bloodline: PedigreeBloodline;
	inbreeding: InbreedingInfo;
	completeness: PedigreeCompleteness;
	pending_paternity: PendingPaternityInfo | null;
}

export interface DescendantAnimalHeader {
	id: number;
	identification: string | null;
	label: string;
	is_tagged: boolean;
	sex: 'M' | 'H' | null;
	breed: string | null;
	category: string | null;
	status: VitalStatus;
	batch_id: number | null;
	batch_name: string | null;
}

export interface DescendantMateRef {
	node_type: 'CARAVAN' | 'SEMEN_SIRE';
	id: number | null;
	semen_sire_id: number | null;
	identification: string | null;
	label: string;
	sex: 'M' | 'H' | null;
}

export interface DescendantInbreeding {
	f: number | null;
	risk: InbreedingRisk;
	risk_label: string;
}

export interface DescendantNode {
	generation: number;
	tree_path: string;
	id: number;
	identification: string | null;
	label: string;
	is_tagged: boolean;
	sex: 'M' | 'H' | null;
	birth_date: string | null;
	breed: string | null;
	category: string | null;
	status: VitalStatus;
	death_date: string | null;
	exit_date: string | null;
	in_herd: boolean;
	batch_id: number | null;
	batch_name: string | null;
	parent_in_tree_id: number;
	parent_in_tree_label: string;
	mate: DescendantMateRef | null;
	sire_status: string;
	is_nursing: boolean;
	inbreeding: DescendantInbreeding;
}

export interface DescendantsBatchCount {
	batch_id: number | null;
	batch: string;
	count: number;
}

export interface DescendantsBatchSexCount {
	batch_id: number | null;
	batch: string;
	females: number;
	males: number;
	total: number;
}

export interface DescendantsSummary {
	total_descendants: number;
	by_generation: Record<string, number>;
	children_total: number;
	children_in_herd: number;
	sons_in_herd: number;
	daughters_in_herd: number;
	children_dead: number;
	children_exited: number;
	children_external: number;
	grandchildren_total: number;
	untagged_children: number;
	pending_paternity_as_candidate_count: number;
	has_more_generations: boolean;
	daughters_by_batch: DescendantsBatchCount[];
	offspring_by_batch: DescendantsBatchSexCount[];
}

export interface DescendantsResponse {
	animal: DescendantAnimalHeader;
	descendants: DescendantNode[];
	summary: DescendantsSummary;
}

export interface KinshipAnimalRef {
	id: number;
	identification: string | null;
	label: string;
	sex: 'M' | 'H' | null;
	breed: string | null;
	status: VitalStatus;
	completeness_index_5g: number;
}

export interface OffspringInbreedingProjection {
	f: number | null;
	risk: InbreedingRisk;
	risk_label: string;
	field_action: string;
}

export interface KinshipResponse {
	a: KinshipAnimalRef;
	b: KinshipAnimalRef;
	kinship: number | null;
	has_sufficient_pedigree: boolean;
	is_lower_bound: boolean;
	relationship_label: string;
	offspring_inbreeding: OffspringInbreedingProjection | null;
	common_ancestors: CommonAncestor[];
}

export interface SimulationBull {
	id: number;
	identification: string | null;
	label: string;
	breed: string | null;
	category: string | null;
	status: VitalStatus;
	batch_id: number | null;
	batch_name: string | null;
}

export interface MatingCell {
	f: number | null;
	risk: InbreedingRisk;
	risk_label: string;
	field_action: string;
	is_lower_bound: boolean;
	has_sufficient_pedigree: boolean;
	relationship_label: string;
	common_ancestors: CommonAncestor[];
}

export interface MatingMatrixRow {
	female_id: number;
	female: string | null;
	label: string;
	breed: string | null;
	category: string | null;
	batch_id: number | null;
	batch_name: string | null;
	by_bull: Record<number, MatingCell>;
	best_bull_id: number | null;
}

export interface MatingRiskyPair {
	bull_id: number;
	bull_label: string;
	female_id: number;
	female_label: string;
	f: number | null;
	risk: InbreedingRisk;
	risk_label: string;
	relationship_label: string;
}

export interface BullBatteryPair {
	bull_a_id: number;
	bull_a_label: string;
	bull_b_id: number;
	bull_b_label: string;
	kinship: number | null;
	has_sufficient_pedigree: boolean;
	relationship_label: string;
}

export interface MatingSimulationSummary {
	pairs: number;
	critical: number;
	high: number;
	moderate: number;
	very_low: number;
	none: number;
	unknown: number;
}

export interface MatingSimulationResponse {
	bulls: SimulationBull[];
	matrix: MatingMatrixRow[];
	risky_pairs: MatingRiskyPair[];
	bull_battery: BullBatteryPair[];
	summary: MatingSimulationSummary;
}

export interface MatingSimulationParams {
	bull_ids: number[];
	batch_id?: number;
	female_ids?: number[];
}

export interface InbreedingListItem {
	id: number;
	identification: string | null;
	label: string;
	is_tagged: boolean;
	sex: 'M' | 'H' | null;
	breed: string | null;
	category: string | null;
	category_id: number | null;
	status: VitalStatus;
	in_herd: boolean;
	batch_id: number | null;
	batch: string | null;
	sire_identification_method: string | null;
	father: ParentRef | null;
	mother: ParentRef | null;
	f: number | null;
	risk: InbreedingRisk;
	risk_label: string;
	completeness_index_5g: number;
	tree_depth: number;
	offspring_count: number;
	f_min: number | null;
	f_max: number | null;
}

export interface InbreedingListSummary {
	total: number;
	with_lineage: number;
	known_f_count: number;
	avg_f: number | null;
	alert_count: number;
	by_risk: Record<InbreedingRisk, number>;
}

export interface InbreedingListMeta {
	current_page: number;
	last_page: number;
	per_page: number;
	total: number;
}

export interface InbreedingListResponse {
	data: InbreedingListItem[];
	summary: InbreedingListSummary;
	meta: InbreedingListMeta;
}

export interface InbreedingListParams {
	batch_id?: number;
	sex?: 'M' | 'H';
	category_id?: number;
	risk?: InbreedingRisk;
	search?: string;
	in_herd_only?: boolean | 0 | 1;
	page?: number;
	per_page?: number;
}
