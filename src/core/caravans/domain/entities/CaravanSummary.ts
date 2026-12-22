import type { ReproductiveStatus } from '../rules/isBreedingCandidate';
import type { BreedingExclusionReasonCode } from './BreedingExclusionReason';
import type { DeathInfo, ExitInfo } from './Death';
import type { CastrationRecord, CastrationStatus } from './Castration';
import type { DehorningRecord, DehorningStatus } from './Dehorning';

/**
 * Light caravan row returned by GET /caravans/summary, for paginated inventory tables.
 * Kept in the API shape (snake_case): it is a read model, not a rich entity.
 */
export interface CaravanSummary {
	id: number;
	/** Null while a calf born here waits for its tag. */
	identification: string | null;
	/** The tag, or "Cría de 4521 ♀" while it has none: what the table shows. */
	label: string;
	is_tagged: boolean;
	/** Registered dead: it lies in a death batch and is no longer operated on. */
	is_dead: boolean;
	death: DeathInfo | null;
	/** Sold: it lies in an exit batch and is no longer operated on. */
	exit: ExitInfo | null;
	category: string | null;
	category_id: number | null;
	category_name: string | null;
	subcategory_id: number | null;
	subcategory_name: string | null;
	teeth: number | null;
	entry_weight: number | null;
	current_weight: number | null;
	breed: string | null;
	breed_id: number | null;
	sex: 'M' | 'H';
	entry_date: string | null;
	batch_id: number | null;
	batch_name: string | null;
	farm_name: string | null;
	/** When the caravan joined its current batch (Y-m-d). */
	batch_assigned_at: string | null;
	/** EMPTY: by her last tacto. UNDIAGNOSED: never diagnosed, or served again. Null for males and calves. */
	gestation_status: GestationStatus | null;
	/** The tacto that found her empty, when she still is. */
	empty_tacto?: { date: string; order_id: number; order_code: string } | null;
	/** Without a pregnancy, she lost her calf and was not served since: "Recién parida sin cría" or "Vacía · cría perdida". */
	calf_loss?: { code: 'calf_lost_lactating' | 'calf_lost'; label: string; milk_until: string | null } | null;
	/** A cow of her first calving, derived from her records; false for a cow whose history is unknown here. */
	is_primiparous?: boolean;
	/** The owner's breeding decision; independent from the veterinary verdict. */
	is_breeding_eligible: boolean;
	breeding_exclusion_reason: BreedingExclusionReasonCode | null;
	breeding_exclusion_reason_label: string | null;
	/** Whether the category breeds (animal_categories.is_reproductive); null without category. */
	is_reproductive_category: boolean | null;
	/** The category and the owner's decision together: NOT_APPLICABLE for a calf or a steer. */
	reproductive_status: ReproductiveStatus;
	castration_status?: CastrationStatus | null;
	castration_status_label?: string | null;
	castration?: CastrationRecord | null;
	dehorning_status?: DehorningStatus | null;
	dehorning_status_label?: string | null;
	dehorning?: DehorningRecord | null;
	/** The running service that keeps this bull in the batch for now; null for everyone else. */
	service_order_code_on_stay?: string | null;
}

export interface CaravanSummaryMeta {
	current_page: number;
	last_page: number;
	per_page: number;
	total: number;
	from?: number | null;
	to?: number | null;
}

export interface CaravanSummaryPage {
	data: CaravanSummary[];
	meta: CaravanSummaryMeta;
}

export type GestationStatus = 'PREGNANT' | 'EMPTY' | 'UNDIAGNOSED';

export type CaravanSummarySort = 'identification' | 'recent';

export interface CaravanSummaryQuery {
	companyId?: number;
	scope?: 'own' | 'external' | 'all';
	/** A batch id, 'unassigned' (caravans in no batch), or undefined (any batch). */
	batchId?: number | string;
	search?: string;
	sex?: 'M' | 'H' | 'ALL';
	sort?: CaravanSummarySort;
	page?: number;
	perPage?: number;
	/** Only the caravans of one animal category. */
	categoryId?: number;
	/** Only the females in this state. */
	gestation?: GestationStatus;
}
