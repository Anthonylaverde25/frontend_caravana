import type {
	TransferOrderHistoryEntry,
	TransferOrderKind,
	TransferOrderStatus
} from '@/core/transfer-orders/domain/entities/TransferOrder';
import type { WeighingIncidentDeclaration } from '@/core/weighing/domain/entities/WeighingIncident';

/** A member of the staff, as an order names them. */
interface StaffRef {
	id: number;
	name: string | null;
}

/** The last time the order was sent to someone by WhatsApp. */
interface NotificationRef {
	employee: StaffRef;
	at: string;
}

/**
 * A birth order (PAR-01) as the API returns it.
 *
 * It shares the lifecycle and the kind of transfer and weaning orders, with the same codes and
 * labels, so the chips, the status filter and the history timeline are theirs. What differs: there
 * is no destination (each calf is born in its mother's batch), the roll is of pregnant FEMALES, and
 * each line ends in what happened to her — a live calf (V), a calf born dead (NM, charged to the
 * mother), a calf that died at foot (M, charged to the calf) or a loss registered outside the sheet.
 * Before that, a line may be OVERDUE: she passed her due date without calving (N), an alert.
 */
export type BirthOrderStatus = TransferOrderStatus;
export type BirthOrderKind = TransferOrderKind;
export type BirthOrderAnimalStatus = 'PENDING' | 'OVERDUE' | 'BORN' | 'BORN_DIED' | 'LOST' | 'SKIPPED';

/**
 * Declared, never inferred from a calf tag being written. ABORTION is legacy: lines registered
 * before the abortion left the sheet. It is never offered.
 */
export type BirthOutcome = 'LIVE' | 'STILLBORN' | 'PERINATAL_DEATH' | 'ABORTION';

export interface BirthOrderSire {
	id: number;
	identification: string;
	is_confirmed: boolean;
}

export interface BirthOrderAnimal {
	id: number;
	/** The mother. */
	caravan_id: number;
	identification: string | null;
	category_label: string | null;
	gestation_id: number | null;
	gestation_start_date: string | null;
	estimated_due_date: string | null;
	gestation_stage: string | null;
	/** Candidate sires of the gestation. Never printed; offered in the review and on the screen. */
	sires: BirthOrderSire[];
	/** The sire the system uses if none is declared: the confirmed one, or the only candidate. */
	suggested_sire_id: number | null;
	source_batch_id: number | null;
	source_batch_name: string | null;
	current_batch_id: number | null;
	current_batch_name: string | null;
	/** A calving found at a round that the order did not list. */
	unplanned: boolean;
	status: BirthOrderAnimalStatus;
	outcome: BirthOutcome | null;
	outcome_label: string | null;
	/** A line closed by a loss registered outside the sheet (Monitoreo Gestacional): its real reason. */
	loss_reason_code: string | null;
	loss_reason_label: string | null;
	event_date: string | null;
	/** N: the day she was found past her due date without calving. Kept after she calves. */
	overdue_reported_at: string | null;
	/** Days since the N, while the line is still OVERDUE. */
	overdue_days: number | null;
	overdue_notes: string | null;
	calf_caravan_id: number | null;
	calf_identification: string | null;
	/** The tag, or "Cría de 4521 ♀" while the calf waits for it. */
	calf_label: string | null;
	calf_sex: string | null;
	calf_batch_id: number | null;
	calf_batch_name: string | null;
	executed_at: string | null;
	observations: string | null;
}

export interface BirthOrderSourceBatch {
	id: number;
	name: string | null;
	head_count: number;
}

export interface BirthOrderSummary {
	id: number;
	code: string;
	status: BirthOrderStatus;
	status_label: string;
	is_open: boolean;
	is_editable: boolean;
	kind: BirthOrderKind;
	kind_label: string;
	period_start: string | null;
	period_end: string | null;
	source_batches: BirthOrderSourceBatch[];
	planned_head_count: number;
	/** Planned plus the unplanned calvings found at the rounds. */
	head_count: number;
	resolved_head_count: number;
	born_head_count: number;
	/** Calved a live calf that died at foot. */
	born_died_head_count: number;
	lost_head_count: number;
	stillborn_head_count: number;
	/** Lines closed by a loss registered outside the sheet. */
	external_loss_head_count: number;
	/** Legacy: abortions marked on the sheet before they left it. */
	abortion_head_count: number;
	/** Open lines: PENDING and OVERDUE. */
	pending_head_count: number;
	/** Past their due date without calving. */
	overdue_head_count: number;
	skipped_head_count: number;
	unplanned_head_count: number;
	requested_by: { id: number; name: string | null } | null;
	emitted_at: string | null;
	printed_at: string | null;
	first_executed_at: string | null;
	closed_at: string | null;
	responsable: string | null;
	assignee: StaffRef | null;
	completed_by: StaffRef | null;
	last_notified: NotificationRef | null;
	can_share_whatsapp: boolean;
	observations: string | null;
	closing_reason: string | null;
	created_at: string | null;
}

export interface BirthOrder extends BirthOrderSummary {
	animals: BirthOrderAnimal[];
	history: TransferOrderHistoryEntry[];
}

/** An order of the list with its roll and without its history (GET /birth-orders?with_roll=1). */
export type BirthOrderWithRoll = BirthOrderSummary & { animals: BirthOrderAnimal[] };

/** POST /birth-orders (and PUT on a draft). */
export interface EmitBirthOrderPayload {
	period_start: string | null;
	period_end: string | null;
	employee_id?: number | null;
	responsable?: string | null;
	observations?: string | null;
	animals: { caravan_id: number }[];
	/** False (the default) saves a draft; true creates the order already issued. */
	issue?: boolean;
}

/** What the screen declares for one female: the outcome and, for a live calf, its data. */
export interface BirthFieldPayload {
	caravan_id: number;
	outcome: BirthOutcome | null;
	/** "No parió en fecha" (N). */
	overdue?: boolean;
	calf_identification?: string | null;
	calf_sex?: 'M' | 'H' | null;
	calf_weight?: number | null;
	/** «Se pesa después»: a live calf goes with its weight or with this. */
	calf_not_weighed?: boolean;
	calf_breed_id?: number | null;
	/** The coat (pelaje): a colour of the catalog that the breed admits. */
	calf_color_id?: number | null;
	calf_teeth?: number | null;
	/** Optional: left empty, the gestation's confirmed sire is used, or it waits in "Paternidad pendiente". */
	father_id?: number | null;
	birth_date?: string | null;
	observations?: string | null;
}

/** POST /birth-orders/register. */
export interface RegisterBirthsPayload extends Omit<EmitBirthOrderPayload, 'animals' | 'issue'> {
	animals: BirthFieldPayload[];
	completed_by_employee_id?: number | null;
	/** A problem with the weighing, declared for the calves weighed later. */
	weighing_incident?: WeighingIncidentDeclaration | null;
}

/** POST /birth-orders/{id}/execute. */
export interface ExecuteBirthOrderBody {
	round_date?: string;
	completed_by_employee_id?: number | null;
	animals: BirthFieldPayload[];
	/** A problem with the weighing, declared for the calves weighed later. */
	weighing_incident?: WeighingIncidentDeclaration | null;
}

export interface BirthWarning {
	code: string;
	message: string;
	row_index?: number | null;
	field?: string;
}

/** What the PAR-01 result says about the order it fulfilled. */
export interface BirthOrderExecutionSummary {
	id: number;
	code: string;
	status: BirthOrderStatus;
	status_label: string;
	kind: BirthOrderKind;
	planned_head_count: number;
	head_count: number;
	resolved_now: number;
	resolved_head_count: number;
	born_head_count: number;
	born_died_head_count: number;
	lost_head_count: number;
	pending_head_count: number;
	overdue_head_count: number;
	pending_identifications: string[];
	overdue_animals: {
		identification: string;
		overdue_reported_at: string | null;
		estimated_due_date: string | null;
	}[];
	/** The order was created on confirming a scanned sheet that carried none. */
	created_from_sheet?: boolean;
	/** A sheet printed blank loaded into its service's season order: opened by it, or already open. */
	season_order?: 'opened' | 'joined';
}

/** The PAR-01 result, from a scanned sheet, an order executed on the screen or a registration. */
export interface BirthResult {
	resolved_count: number;
	live_count: number;
	stillborn_count: number;
	perinatal_death_count: number;
	overdue_new_count: number;
	overdue_resolved_count: number;
	overdue_open_count: number;
	already_registered_count: number;
	differs_count: number;
	males_count: number;
	females_count: number;
	unplanned_count: number;
	/** Calves born without a tag: they wait in their batch for "Caravanear crías". */
	untagged_calves_count?: number;
	calves: {
		mother: string;
		calf: string | null;
		calf_label?: string;
		sex: string;
		batch_id: number | null;
		batch_name: string | null;
		father_id: number | null;
	}[];
	overdue_new: { mother: string; overdue_reported_at: string; estimated_due_date: string | null }[];
	overdue_resolved: {
		mother: string;
		overdue_reported_at: string;
		event_date: string;
		days_after_report: number;
		days_after_due: number | null;
	}[];
	already_registered: {
		row_index: number;
		caravana_madre: string;
		kind: 'already' | 'overdue_kept';
		message: string;
	}[];
	warnings: BirthWarning[];
	birth_order: BirthOrderExecutionSummary;
}

/** One order a registration touched: the new one, or an open one that held some of the females. */
export interface RegisteredBirthOrder {
	id: number;
	code: string;
	status: string;
	created: boolean;
	message: string;
	warnings: BirthWarning[];
}

/** `order` and `data` are the first order touched (the new one, when there is one); `orders`, every one. */
export interface RegisterBirthsResult {
	message: string;
	order: BirthOrder;
	data: BirthResult;
	orders: RegisteredBirthOrder[];
}

/** One row problem of a PAR-01 422: the cell it points at, when it points at one. */
export interface BirthRowError {
	row_index: number;
	caravana_madre: string;
	errors: { code: string; message: string; field?: string }[];
}
