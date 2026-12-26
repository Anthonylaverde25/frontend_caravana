import type { BullStayRow } from '../entities/OrderSheet';
import type { BullLocation } from '../entities/ServiceBull';

/**
 * The trip of a bull through a registered service, filled with what his movements say: he came from
 * where he was that day, and went to another batch than the one he served.
 */
export function newBullStay(
	batchId: number,
	bull: { id: number; tag: string },
	location: BullLocation | null,
	days: { start: string; end: string }
): BullStayRow {
	const destination = [location?.current_batch_id, location?.batch_id].find((id) => id != null && id !== batchId);

	return {
		maleId: bull.id,
		tag: bull.tag,
		originBatchId: location?.batch_id ?? '',
		joinedAt: days.start,
		retiredAt: days.end,
		destinationBatchId: destination ?? '',
		location
	};
}
