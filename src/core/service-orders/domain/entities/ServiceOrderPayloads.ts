import type { PlaceDecisionPayload, PlaceReading, ServicePlacePayload } from './ServicePlace';

/** A batch of a new order; its place (Potreros H2) is kept as the planned paddock when it starts later. */
export interface IssueLotPayload extends ServicePlacePayload {
	batch_id: number;
	service_type: 'single' | 'multi' | 'rotation';
	is_controlled_service: boolean;
	male_caravan_ids: number[];
	/** Absent in a natural service: every empty female of the batch. */
	selected_female_caravan_ids?: number[];
	planned_semen?: { female_caravan_id: number; item_id: number }[];
}

export interface IssueServiceOrdersPayload {
	service_method: 'NATURAL' | 'AI';
	start_date: string;
	end_date?: string | null;
	observations?: string | null;
	employee_id?: number | null;
	lots: IssueLotPayload[];
	/** Include the females that would not rest enough after calving before the service ends. */
	accept_not_rested?: boolean;
}

export interface RegisterBullStayPayload {
	male_caravan_id: number;
	origin_batch_id: number | '';
	joined_at: string;
	retired_at: string;
	destination_batch_id: number | '';
}

export interface RegisterServiceOrdersPayload {
	service_method: 'NATURAL' | 'AI';
	start_date: string;
	end_date: string;
	observations?: string | null;
	employee_id?: number | null;
	completed_by_employee_id?: number | null;
	lots: { batch_id: number; female_caravan_ids: number[]; bulls: RegisterBullStayPayload[] }[];
}

export interface UpdatePlannedPayload {
	start_date: string;
	end_date: string | null;
	observations: string | null;
	employee_id?: number | null;
	male_caravan_ids: number[];
	/** What the heifers are for now, when the review asks it. */
	place_decisions?: PlaceDecisionPayload[];
}

/** A planned order on the day it really starts: its place, and its bulls when they change. */
export interface StartPlannedPayload extends ServicePlacePayload {
	start_date: string;
	/** Only when an earlier start moves the end with it: without it, the planned one stays. */
	end_date?: string;
	male_caravan_ids?: number[];
}

export interface ReplaceBullPayload {
	retired_male_caravan_id: number;
	replacement_male_caravan_id: number;
	replacement_date: string;
	reason: string;
	/** Null when he died: he goes nowhere. */
	destination_batch_id: number | null;
	notes: string | null;
}

export interface RetireBullPayload {
	male_caravan_id: number;
	retirement_date: string;
	reason: string;
	destination_batch_id: number | null;
	notes: string | null;
}

/** Bulls that enter a running service on a day. */
export interface AddBullsPayload {
	male_caravan_ids: number[];
	date: string;
	place_decisions: PlaceDecisionPayload[];
}

export interface AddBullsReview {
	/** Bulls that cannot enter, each with its reason. */
	skipped: { id: number; tag: string; reason: string }[];
	/** Batches of the paddock nobody serves, which meet the bulls now; null when there are none. */
	place_review: PlaceReading | null;
}

/** An order just saved, by what the screens need of it. */
export interface SavedServiceOrder {
	id: number;
	code: string;
}

export interface IssuedServiceOrders {
	orders: SavedServiceOrder[];
	planned: boolean;
	warnings: string[];
}
