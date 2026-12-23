import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';

/** The paddock a batch is created in, with the service whose bulls are there (if any) and its current use. */
export type NewBatchPaddock = Pick<PaddockOccupancy, 'id' | 'name' | 'service' | 'currentCover'>;

/** Whether the females that go into the new batch enter the service of the bulls in its paddock. */
export type NewBatchEntry = 'INCLUDE' | 'ACCEPT';

/** Two services share the paddock (a juntada): the user says which one the batch is with. */
export const needsJoinChoice = (paddock: NewBatchPaddock | undefined): boolean =>
	(paddock?.service?.together.length ?? 0) > 0;

/** Only a batch that can hold females to serve is asked about; a fattening one has nobody for the bulls. */
export const asksServiceEntry = (paddock: NewBatchPaddock | undefined, activityCode: string | undefined): boolean =>
	!!paddock?.service && ['CRIA', 'RECRIA'].includes((activityCode ?? '').toUpperCase());

/** What the creation sends about its paddock. */
export function newBatchPlace(
	paddock: NewBatchPaddock,
	date: string,
	joinOrderId: number | null,
	entry: NewBatchEntry | null
) {
	return {
		paddock_id: paddock.id,
		paddock_date: date,
		join_order_id: joinOrderId,
		...(entry ? { place_decisions: [{ group: 'batch:new', action: entry }] } : {})
	};
}
