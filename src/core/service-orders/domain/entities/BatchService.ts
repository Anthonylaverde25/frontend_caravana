import type { ServicePlacePayload } from './ServicePlace';

export type ServiceType = 'single' | 'multi' | 'rotation';

/**
 * A service started on a batch, or on several of a paddock. No batch is created: the service is an
 * order over the batch, the females stay and the bulls join them.
 */
export interface StartBatchServicePayload extends ServicePlacePayload {
	/** AI (semen S-B): no bulls, females picked one by one, semen planned per female. */
	service_method?: 'NATURAL' | 'AI';
	planned_semen?: { female_caravan_id: number; item_id: number | null }[];
	male_caravan_ids: number[];
	/** Only for controlled service / AI: natural service exposes every empty female of the batch. */
	selected_female_caravan_ids?: number[];
	planned_start_date: string;
	planned_end_date?: string;
	service_type?: ServiceType;
	is_controlled_service?: boolean;
	observations?: string;
	/** Include the females that would not rest enough after calving before the service ends. */
	accept_not_rested?: boolean;
	/** The other batches the same bulls serve from the start (Potreros P17). */
	served_batch_ids?: number[];
}

export interface StartedBatchService {
	id: number;
	service_method?: string;
}
