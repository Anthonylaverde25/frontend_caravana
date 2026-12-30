/** What a group of the place review asks for (Potreros P12). */
export type PlaceAction =
	| 'SET_ASIDE'
	| 'ACCEPT'
	| 'MOVE'
	| 'INCLUDE'
	| 'BULL_GOES'
	| 'BULL_STAYS'
	| 'TO_REPLACEMENT'
	/** The whole batch becomes Cría, without waiting for the tacto. */
	| 'TO_BREEDING'
	| 'DECIDE_LATER'
	/** The plan of a batch left with other bulls: it stands, changes its day or is given up. */
	| 'KEEP_PLAN'
	| 'RESCHEDULE_PLAN'
	| 'CANCEL_PLAN';

/** A group of animals standing where the bulls go out, with what the start needs from the user. */
export interface PlaceGroup {
	key: string;
	kind:
		| 'OTHER_ORDER'
		| 'QUARANTINE'
		| 'FERTILE_MALES'
		| 'UNFIT_IN_SERVED'
		/** Males of an Invernada batch that enters whole: they go to another batch or stay in it. */
		| 'MALES_IN_SERVED'
		| 'OTHER_BATCH'
		/** The paddock a batch is moved out to has the bulls of another service. */
		| 'ENTRY_ELSEWHERE'
		/** A bull of the planned service the batch gives up by going in with other bulls. */
		| 'PLAN_BULL'
		/** The planned service of a batch that stays with other bulls without planning it. */
		| 'OWN_PLAN'
		/** What the heifers are for now: another destination on record, none, or already replacement. */
		| 'HEIFERS'
		/** What a whole Invernada batch is for now: whatever is answered, it leaves Invernada. */
		| 'FATTENING'
		| 'HEIFER_WEIGHT'
		| 'SERVED'
		| 'BYSTANDERS';
	/** BLOCK stops the start, DECIDE waits for a decision, INFO is only shown. */
	severity: 'BLOCK' | 'DECIDE' | 'INFO';
	batch: { id: number; name: string } | null;
	message: string;
	/** Their category comes when they may be sent to another batch: it says which ones take them. */
	caravans: {
		id: number;
		tag: string;
		reason?: string;
		category_id?: number | null;
		subcategory_id?: number | null;
	}[];
	options: PlaceAction[];
	/** Suggested, never marked: the user answers every question. */
	default: PlaceAction | null;
	counts: Record<string, number> | null;
	/** Why an option is missing, or what an answer leads to. */
	note: string | null;
	/** The planned service an OWN_PLAN question is about. */
	plan?: { order_id: number; code: string; start_date: string; end_date: string | null } | null;
	answer: PlaceAction | null;
}

/** The answer to one question, as the API takes it. */
export interface PlaceDecisionPayload {
	group: string;
	action: PlaceAction;
	destination_batch_id?: number;
	destination_paddock_id?: number;
	reason?: string;
	/** The new day of a rescheduled plan. */
	date?: string;
}

/** A place read with the answers given so far: what is still missing and what will happen. */
export interface PlaceReading {
	groups: PlaceGroup[];
	/** Group key → what its answer still needs; empty when it can go ahead. */
	missing: Record<string, string>;
	/** Who else is there and takes no part. */
	notices: string[];
	/** «Qué va a pasar», one sentence per consequence. */
	outcome: string[];
	exposure: { bulls: number; females: number };
}

/** What changed since a planned order was planned (P8). */
export interface PlanDifference {
	code: 'PADDOCK' | 'HEADS' | 'BULL_NOT_FIT';
	message: string;
	planned?: { id: number; name: string } | number;
	today?: { id: number; name: string } | number | null;
	bull?: { id: number; tag: string };
	options: ('STAY_WHERE_IT_IS' | 'MOVE_TO_PLANNED' | 'REMOVE' | 'PICK_OTHER')[];
}

export interface ServiceStartReview {
	place: (PlaceReading & { paddock: { id: number; name: string } | null }) | null;
	can_start: boolean;
	blockers: { code: string; message: string; group?: string }[];
	warnings?: { code: string; message: string }[];
	plan_differences?: PlanDifference[];
}

/** Where the bulls go out: where the batch is, another paddock, or a place not registered. */
export type ServicePlace =
	| { mode: 'WHERE_BATCH_IS' }
	| { mode: 'PADDOCK'; paddockId: number | null }
	| { mode: 'UNREGISTERED' };

/** What the user does with a planned bull that is no longer fit: take it out, or the bull that replaces it. */
export type BullAnswerValue = 'REMOVE' | number;

/** The place of a natural service and the answers to its questions, as the start of an order takes them. */
export interface ServicePlacePayload {
	paddock_id?: number | null;
	unregistered_place?: 1;
	place_decisions?: PlaceDecisionPayload[];
}
