/** Where a bull was on the days of a registered service. */
export interface BullLocation {
	caravan_id: number;
	/** Where its movements put it on the day asked. */
	batch_id: number | null;
	current_batch_id: number | null;
	/** It moved after the service: the batch it is in today does not change. */
	moved_after: boolean;
}

/** A bull serving today in an active order: no other order can take him. */
export interface BusyBull {
	caravan_id: number;
	identification: string;
	order_id: number;
	order_code: string;
	/** Day the bull joined the order. */
	since?: string | null;
	/** Where the service is today (P18); null with has_location = a place not registered. */
	paddock_name?: string | null;
	has_location?: boolean;
	/** The bull's own batch (his Torada). */
	batch_id?: number | null;
	/** His order's service ended with him still in the paddock: a new order started from a batch may take him. */
	left_alone?: boolean;
	/** Not serving today, but elsewhere on the day chosen: from when he can enter (null = he never left that order). */
	free_from?: { day: string | null; inOrder: boolean };
}

/** From which day a bull that is not serving today can enter a service. */
export interface BullFreeFrom {
	caravan_id: number;
	identification: string;
	/** The last order he served in; null when what holds him is a change of batch. */
	order_code: string | null;
	day: string | null;
}

/** A bull whose last exit from an order was for health, with nothing clearing him since. */
export interface BullRetiredForHealth {
	caravan_id: number;
	identification: string;
	order_id: number;
	order_code: string;
	retired_on: string;
	reason: string | null;
	reason_label: string;
}

/** A female that still owes her tacto to an open order. */
export interface PendingTactoFemale {
	caravan_id: number;
	order_id: number;
	order_code: string;
}
