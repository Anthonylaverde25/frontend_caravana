import type { ServiceEntryKind } from '@/core/batches/domain/entities/Batch';

/** Why a female stopped being exposed to the bulls of a service. */
export type ServiceExposureExitReason = 'TRANSFERRED_OUT' | 'BULLS_WITHDRAWN' | 'SERVICE_CLOSED' | 'DEATH' | 'SALE';

/**
 * Current verdict of a female for one order. UNCHECKED blocks the closing; NOT_DIAGNOSED is declared
 * with a reason; EXITED means she died or was sold before any verdict.
 */
export type FemaleReproductiveVerdict = 'UNCHECKED' | 'PREGNANT' | 'EMPTY' | 'NOT_DIAGNOSED' | 'EXITED';

/** The ones a person can declare. */
export type DeclarableReason = 'NOT_GATHERED' | 'NOT_FOUND' | 'OTHER';

/** The last two are written by the system: what happened to her is recorded in another order. */
export type NotDiagnosedReason = DeclarableReason | 'CHECKED_IN_OTHER_ORDER' | 'PREGNANT_BEFORE_SERVICE';

/** Her tacto has to be loaded there, was loaded there, or she was pregnant from there. */
export type OtherOrderKind = 'LOAD_THERE' | 'CHECKED_THERE' | 'PREGNANT_BEFORE';

/** Optional note on why a female of an AI order was never inseminated (IA12). */
export type NotInseminatedReason = 'NOT_PRESENTED' | 'DEVICE_LOST' | 'DISCARDED' | 'OTHER';

/** Days a bull was with a female. */
export interface SireStay {
	/** Null: not known. */
	from: string | null;
	/** Null: he is still with her. */
	until: string | null;
	/** The other order he was serving in; null: this one. */
	order_code: string | null;
	/** He was of no service: loose in the paddock with her. */
	loose?: boolean;
}

export interface DiagnosisSireCandidate {
	type: 'caravan' | 'semen_sire';
	id: number | null;
	semen_sire_id: number | null;
	identification: string;
	/** Days she was inseminated with him; empty for a bull. */
	inseminated_on: string[];
	stays: SireStay[];
}

/** A bull that was in the order at any time, and his days in it. */
export interface OrderBull {
	id: number;
	identification: string;
	joined_at: string | null;
	retired_at: string | null;
}

export interface SuggestedSire {
	type: 'caravan' | 'semen_sire';
	id: number | null;
	semen_sire_id: number | null;
	label: string;
	reason: 'insemination_date' | 'repaso_date';
	inseminated_on: string | null;
	estimated_conception_date: string;
}

export interface DiagnosisFemale {
	female_caravan_id: number;
	identification: string;
	current_batch_id: number | null;
	current_batch_name: string | null;
	/** The served batch she was with the bulls in (V14). */
	exposed_batch_id?: number | null;
	exposed_batch_name?: string | null;
	entry_kind?: ServiceEntryKind;
	reproductive_status: FemaleReproductiveVerdict;
	diagnosed_at: string | null;
	exposed_from: string | null;
	exposed_until: string | null;
	exit_reason: ServiceExposureExitReason | null;
	gestation_id: number | null;
	gestation_stage: 'head' | 'body' | 'tail' | null;
	gestation_months: number | null;
	not_diagnosed_reason: NotDiagnosedReason | null;
	not_diagnosed_notes: string | null;
	assigned_male_caravan_id: number | null;
	/** Bulls (of other orders too) or semen sires that served her: her candidate sires. */
	sire_candidates?: DiagnosisSireCandidate[];
	/** Who a pregnant tacto confirms by itself: the only bull of the order, when she was with nobody else. */
	sole_sire?: { id: number | null; semen_sire_id: number | null; identification: string } | null;
	/** Confirmed at the chute only when the order had a single sire all along; else settled on the calf. */
	confirmed_sire_id?: number | null;
	confirmed_semen_sire_id?: number | null;
	confirmed_sire_label?: string | null;
	suggested_sire?: SuggestedSire | null;
	/** The other order her tacto is a matter of: she was with the bulls of both. */
	other_order?: { id: number; code: string; kind: OtherOrderKind } | null;
	/** The verdict before the current one (or the last one, when she was reopened as pending). */
	previous_diagnosis: {
		verdict: FemaleReproductiveVerdict;
		round_number: number | null;
		round_date: string | null;
	} | null;
	diagnoses_count: number;
	/** Empty scanned while still exposed to the bulls. */
	is_provisional_empty: boolean;
	is_final_if_closed_today: boolean;
	/** AI (semen S-B): latest live insemination. */
	last_insemination_on?: string | null;
	not_inseminated_reason?: NotInseminatedReason | null;
	/** AI without repaso: never inseminated, so neither scanned nor counted (IA12). */
	is_not_inseminated?: boolean;
	/** AI without repaso: an empty scanned on or after this day is final (IA11). */
	empty_final_after?: string | null;
	/** Her last day with the bull (or straw) + the detection delay: an empty is trusted from then. */
	empty_confirm_from?: string | null;
	/** A final empty scanned before that day: it may be an early pregnancy, to scan again. */
	is_empty_to_confirm?: boolean;
}

export interface ScreenDiagnosisPayload {
	caravan_id: number;
	is_pregnant: boolean;
	gestation_stage?: 'head' | 'body' | 'tail' | null;
	gestation_months?: number | null;
	empty_destination_batch_id?: number | null;
	/** Why the verdict already given on that tacto day is changed. */
	correction_reason?: string;
}

export interface NotDiagnosedPayload {
	female_caravan_id: number;
	reason: NotDiagnosedReason;
	notes?: string | null;
}
