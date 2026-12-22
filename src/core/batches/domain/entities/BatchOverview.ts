export type BatchAlertSeverity = 'error' | 'warning' | 'info';

export type BatchAlertType =
	| 'OVERDUE_BIRTH'
	| 'SANITARY_EXPOSURE'
	| 'ENTRY_INCIDENT'
	| 'INCOMING_PURCHASE'
	| 'ACTIVE_SERVICE'
	| 'PENDING_ORDER'
	| 'UNWEIGHED'
	| 'BREEDING_PENDING'
	| 'KEPT_FOR_SALE';

export type BatchAlertLinkKind =
	| 'entry_order'
	| 'birth_order'
	| 'transfer_order'
	| 'weaning_order'
	| 'service_order'
	| 'sanitary_exposure_alert'
	/** The batch itself: its females pass to Cría. */
	| 'breeding_step';

export interface BatchAlert {
	type: BatchAlertType;
	severity: BatchAlertSeverity;
	message: string;
	count: number | null;
	link: { kind: BatchAlertLinkKind; id: number; code: string | null } | null;
}

export interface BatchCategoryCount {
	category_id: number | null;
	name: string | null;
	count: number;
	/** The head of the category with a weight on record, their average and the kilos they add up to. */
	weighed_count: number;
	average_weight: number | null;
	total_weight: number | null;
	/** A category of both sexes (Ternero), told per sex, males first; null for the others. */
	sexes?: BatchCategorySex[] | null;
}

export interface BatchCategorySex {
	sex: 'M' | 'H';
	count: number;
	weighed_count: number;
	average_weight: number | null;
	total_weight: number | null;
}

/**
 * GET /batches/{id}/weights/by-category: one row per day a category was weighed; a category of both
 * sexes (Ternero) has one row per sex. The average takes
 * the latest weight of each animal in the batch today, so moves never bend a curve.
 */
export interface BatchCategoryWeightPoint {
	weighing_date: string;
	category_id: number | null;
	category_name: string | null;
	sex: 'M' | 'H' | null;
	average_weight: number;
	weighed_count: number;
	head_count: number;
}

/** A bull a running service keeps in the batch for now: he goes back when the service ends. */
export interface BatchBullOnService {
	caravan_id: number;
	identification: string | null;
	category_name: string | null;
	weight: number | null;
	order_id: number;
	order_code: string;
	joined_at: string | null;
	origin_batch_id: number | null;
	origin_batch_name: string | null;
}

/**
 * Females of the batch: pregnant ones carry a current gestation, empty ones by their last tacto, and
 * undiagnosed the rest of the ones that breed (never diagnosed, or served again).
 */
export interface BatchReproductiveState {
	females: number;
	pregnant: number;
	empty: number;
	undiagnosed: number;
	overdue: number;
}

/**
 * GET /batches/{id}/overview: what the batch page shows above its caravans. Head, weights and the
 * running service travel with the batch itself.
 */
export interface BatchOverview {
	batch_id: number;
	sex_composition: { M: number; H: number };
	category_composition: BatchCategoryCount[];
	last_weighing_date: string | null;
	/** Null outside Cría. */
	reproductive: BatchReproductiveState | null;
	/** Sorted by severity: error, warning, info. */
	alerts: BatchAlert[];
	/** Uncastrated males eligible for castration in this batch. */
	castration_candidate_count: number;
	/** Male cattle without recorded dehorning in this batch. */
	dehorning_candidate_count?: number;
	/** Physically in the batch, but out of its composition and weights above. */
	bulls_on_service: BatchBullOnService[];
}
