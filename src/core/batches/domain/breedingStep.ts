/** How the pregnant females of a Recría or Invernada batch become Cría. */
export type BreedingAnswer = 'EXISTING_BATCH' | 'NEW_BATCH' | 'WHOLE_BATCH' | 'FOR_SALE' | 'LATER';
export type BreedingRest = 'FOR_SALE' | 'LATER';

export interface BreedingFemale {
	caravan_id: number;
	identification: string;
	/** She already calved: passes with her calf. */
	calved: boolean;
	/** Calves in the batch with her: they pass with her. */
	calves_at_foot?: number;
	/** A heifer that is not «Reposición», or a cull cow: the user says whether she stays as a mother. */
	asks_replacement: boolean;
	/** The cull cow: she stays as a cow of the general herd, never as replacement. */
	cull_cow?: boolean;
	weight: number | null;
	/** «Son para venta», said before; only told when asked from the batch. */
	for_sale?: boolean;
}

export interface BreedingTarget {
	id: number;
	name: string;
	paddock_name: string | null;
	same_paddock: boolean;
	/** The running service whose bulls are with it; null without bulls. */
	service_code?: string | null;
}

/** What the API asks about one batch out of Cría. */
export interface BreedingQuestion {
	batch_id: number;
	batch_name: string;
	/** The activity they leave: Recría or Invernada. */
	activity_name: string | null;
	paddock_id: number | null;
	paddock_name: string | null;
	females: BreedingFemale[];
	/** Only shown as suggested, never answered for the user. */
	suggested: BreedingAnswer | null;
	/** Why the whole batch cannot become Cría; null when it can. */
	whole_batch_problem: string | null;
	/** The ones that would become Cría without being pregnant, with the whole batch. */
	not_pregnant: number;
	/** Castrated males that would become Cría too, with the whole batch. */
	castrated_males: number;
	targets: BreedingTarget[];
}

/** One answer, as the API takes it. */
export interface BreedingStepPayload {
	batch_id: number;
	answer: BreedingAnswer;
	target_batch_id: number | null;
	new_batch_name: string | null;
	/** Null = all of them. */
	caravan_ids: number[] | null;
	rest: BreedingRest | null;
	to_replacement: boolean | null;
}

export interface BreedingStepResult {
	batch_id: number;
	batch_name: string;
	answer: BreedingAnswer;
	step_id: number | null;
	target_batch_id: number | null;
	target_batch_name: string | null;
	passed: number;
	order_code: string | null;
	message: string;
}

/** A step that still holds: it can be undone. */
export interface StandingBreedingStep {
	id: number;
	kind: 'EXISTING_BATCH' | 'NEW_BATCH' | 'WHOLE_BATCH';
	stepped_on: string;
	animals: number;
	source_batch_name: string;
	target_batch_id: number;
	target_batch_name: string;
	from_activity_name: string;
	to_activity_name: string;
}

/** What undoing it puts back, or why it cannot be undone. */
export interface BreedingStepVoidPreview {
	id: number;
	can_void: boolean;
	blockers: string[];
	effects: string[];
}
