import type { BreedingQuestion, BreedingStepPayload, BreedingStepResult } from '@/core/batches/domain/breedingStep';
import type { NotDiagnosedPayload, NotInseminatedReason, ScreenDiagnosisPayload } from './Diagnosis';

export type ServiceClosureBullAction = 'MOVE_NOW' | 'SCHEDULE' | 'STAY';
export type ServiceClosureRemainingFemalesAction = 'MOVE_OUT' | 'CONTINUE_SERVICE';

/** When a female got pregnant, as the user says it at the closing. */
export type ConceptionOrigin = 'BEFORE' | 'IN_SERVICE';

/** Pregnant females whose months point to days with other bulls, before this service. */
export interface ConceptionQuestion {
	/** Earlier order and first day with its bulls. */
	key: string;
	order_id: number;
	order_code: string;
	title: string;
	context: string[];
	options: { value: ConceptionOrigin; label: string }[];
	females: { caravan_id: number; identification: string; months: number }[];
}

/** What the closing has to ask about its pregnant females. */
export interface ClosingQuestions {
	conception_questions: ConceptionQuestion[];
	breeding_questions: BreedingQuestion[];
}

/** Females left with the bulls without planning it: told apart, out of the rate of the order. */
export interface UnplannedExposureSummary {
	total: number;
	pregnant: number;
	empty: number;
	pending: number;
	/** No diagnosis here: checked in another order, not gathered, or she left. */
	other: number;
}

export interface CloseServiceOrderDiagnosisPayload {
	closing_date: string;
	round_date: string;
	observations: string | null;
	diagnoses: ScreenDiagnosisPayload[];
	not_diagnosed: NotDiagnosedPayload[];
	/** When the ones that were with other bulls before this service got pregnant. */
	conception_origins: { female_caravan_id: number; origin: ConceptionOrigin }[];
	/** One destination per served batch for its final empties; a batch not listed keeps them. */
	empties_targets: { batch_id: number; target_batch_id: number }[];
	/** How the pregnant ones of each Recría batch become Cría. */
	breeding_steps: BreedingStepPayload[];
	bull_action: ServiceClosureBullAction | null;
	bull_destination_batch_id: number | null;
	/** One per bull, instead of the one for all: they leave now for different batches. */
	bull_destinations?: { male_caravan_id: number; destination_batch_id: number }[];
	scheduled_movement_date: string | null;
	remaining_females_action: ServiceClosureRemainingFemalesAction | null;
	remaining_females_target_batch_id: number | null;
	/** AI (semen S-B): optional note per never inseminated female (IA12). */
	not_inseminated_reasons: { female_caravan_id: number; reason: NotInseminatedReason | null }[];
	completed_by_employee_id: number | null;
}

export interface CloseServiceOrderDiagnosisResult {
	message: string;
	continuation_order: { id: number; code: string } | null;
	transfer_order: { id: number; code: string } | null;
	moved_female_ids: number[];
	/** Tacto rows whose months place the conception outside the service (recorded, left as an incident). */
	conception_warnings?: string[];
	breeding_steps?: BreedingStepResult[];
}
