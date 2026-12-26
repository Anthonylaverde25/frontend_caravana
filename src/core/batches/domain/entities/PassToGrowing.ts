/** What the heifers are for from now on, as the API takes it. */
export type HeiferDestination = 'REPLACEMENT' | 'UNDECIDED';

/** «Pasar a Recría»: heifers of a fattening batch that change of batch without leaving the paddock. */
export interface PassToGrowingPayload {
	caravan_ids: number[];
	date: string;
	target_batch_id: number | null;
	new_batch: { name: string; is_confined: boolean } | null;
	heifer_destination: HeiferDestination;
}

export interface PassToGrowingResult {
	batch_id: number;
	batch_name: string;
	created: boolean;
	moved: number;
	order_code: string;
	message: string;
}
