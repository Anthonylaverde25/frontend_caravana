import type {
	SexComposition,
	TroopCondition,
	BatchNameMode,
	EntryOrderDestinationPayload,
	ArrivalFindingCode
} from './EntryOrder';

/** The troop as the "Alta de Lote Externo" form sends it. */
export interface StoreEntryOrderPayload {
	confirm?: boolean;
	provider_id: number;
	farm_id: number;
	auction_number: string | null;
	batch_name_mode: BatchNameMode;
	batch_name: string | null;
	/** One line per category bought; the order's head is their sum. Required to confirm. */
	categories: { category_id: number; head_count: number | null }[];
	/** Required to confirm; a draft may send them null. */
	sex_composition: SexComposition | null;
	male_count: number | null;
	female_count: number | null;
	condition: TroopCondition | null;
	age_min_months: number | null;
	age_max_months: number | null;
	knows_to_eat: boolean | null;
	tick_vaccinated: boolean | null;
	shrink_percent: number | null;
	estimated_weight: number | null;
	min_weight: number | null;
	max_weight: number | null;
	purchase_date: string;
	employee_id?: number | null;
	responsable: string | null;
	observations: string | null;
	breeds: {
		breed_id: number;
		color_id: number | null;
		category_position?: number | null;
		head_count?: number | null;
		male_count?: number | null;
		female_count?: number | null;
	}[];
	/** Where the animals go; empty: everything goes to the transit batch. */
	destinations: EntryOrderDestinationPayload[];
}

/** "Editar distribución": the whole set of destinations, and the transit batch's name when one is needed. */
export interface RedistributePayload {
	destinations: EntryOrderDestinationPayload[];
	transit_batch_name: string | null;
	/** Why a confirmed purchase changes its plan (optional): written on its deviation. */
	reason?: string | null;
}

/** "Dar de baja pendientes": head received without caravan that will never get one. */
export interface WriteOffPendingPayload {
	dte_id: number;
	batch_id: number;
	head_count: number;
	reason: string;
	completed_by_employee_id?: number | null;
}

/** A DTE as loaded: its number and date (required) and the head it declares. No caravans: they are written down on arrival. */
export interface LoadDtePayload {
	dte_number: string;
	dte_date: string;
	head_count: number;
	observations: string | null;
}

/**
 * An animal received: its caravan and, when the order needs them, sex (order of both sexes), breed
 * line (order with several) and category line (when its sex admits several of the order's) — by
 * position, or as written on an ING-03 printed with words (`*_text`, resolved by the server).
 * `body_condition`: official scale 1 to 5, in steps of 0.5.
 */
export interface ReceivedAnimalPayload {
	caravana: string;
	sex: 'M' | 'H' | null;
	breed_position: number | null;
	category_position?: number | null;
	breed_text?: string | null;
	color_text?: string | null;
	category_text?: string | null;
	weight: number | null;
	/** The weight is its category's average, not a weighing of the animal. */
	weight_is_average?: boolean;
	body_condition: number | null;
	arrival_findings?: ArrivalFindingCode[];
	/** Distributed by animal at the chute: the batch it goes to… */
	batch_id?: number;
	/** …or the order's transit batch. */
	to_transit?: boolean;
}

/** "Registrar ingreso": the DTE arrives with its animals, so it carries their entry day. */
export interface RegisterEntryPayload extends Omit<StoreEntryOrderPayload, 'confirm'> {
	dte: LoadDtePayload & {
		entered_at: string;
		animals: ReceivedAnimalPayload[];
		/** Head of the DTE that did not come off the truck, with why: a registration leaves nothing in transit. */
		missing_head_count?: number;
		missing_reason?: string | null;
	};
	close_incomplete_reason: string | null;
}

/**
 * "Registrar viaje": another truck of a purchase on record — its DTE (new, or one already loaded
 * whose head were in transit) and a caravan for every animal that came off, in one step.
 */
export interface RegisterTripPayload {
	dte_id?: number | null;
	dte?: LoadDtePayload | null;
	received_at: string;
	animals: ReceivedAnimalPayload[];
	missing_head_count: number;
	reason: string | null;
	tri_number?: string | null;
	destinations?: EntryOrderDestinationPayload[];
	destination_reason?: string | null;
}

/**
 * A reception of one DTE. By hand it confirms `received_head_count`, the head that arrived: that
 * closes the DTE, a difference raises an incident, and its caravans are optional. Without it (an
 * ING-03, or caravans written later) each animal is a caravan, and head left out stay in transit
 * unless declared missing, with a reason.
 */
export interface ReceivePayload {
	received_head_count?: number | null;
	/** The head counted that went to each batch, when they went to more than one. Without id: the transit batch. */
	heads_by_batch?: { batch_id: number | null; head_count: number }[];
	/** Where the animals go, decided at the reception: the order's distribution from now on. */
	destinations?: EntryOrderDestinationPayload[];
	/** Why the animals go elsewhere than planned (optional): written on the deviation. */
	destination_reason?: string | null;
	/** The SENASA TRI its caravans were read from, if one was attached. */
	tri_number?: string | null;
	method: 'MANUAL' | 'SHEET';
	received_at: string;
	dte_id: number | null;
	animals: ReceivedAnimalPayload[];
	missing_head_count: number;
	reason: string | null;
	/** From a scanned ING-03: the sheet and the pages it covers. */
	receipt_sheet_id?: number | null;
	pages?: number[];
	/** Operator who actually completed the work on site (handover support). */
	completed_by_employee_id?: number | null;
}

/** "Corregir cabezas" of a DTE loaded wrong. */
export interface CorrectDteHeadCountPayload {
	head_count: number;
	reason: string;
}
