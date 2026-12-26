import type { SelectedBatchState, ServiceMethodType } from '../entities/OrderSheet';
import type { ServicePlace } from '../entities/ServicePlace';

/** A natural service with every empty female of the batch (not controlled, not AI) is reviewed by place (P12). */
export const lotHasPlace = (type: ServiceMethodType, lot: SelectedBatchState): boolean =>
	type === 'TRADITIONAL' && lot.mode === 'complete';

/** The place as the API takes it (start-review, start-service, start of a planned order). */
export function placeParams(place: ServicePlace): { paddock_id?: number | null; unregistered_place?: 1 } {
	if (place.mode === 'PADDOCK') return { paddock_id: place.paddockId };

	if (place.mode === 'UNREGISTERED') return { unregistered_place: 1 };

	return {};
}
