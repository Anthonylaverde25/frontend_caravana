import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';

/** The paddock a batch is created in, with the service whose bulls are there (if any). */
export type NewBatchPaddock = Pick<PaddockOccupancy, 'id' | 'name' | 'service'>;

/** Two services share the paddock (a juntada): the user says which one the batch joins. */
export const needsJoinChoice = (paddock: NewBatchPaddock | undefined): boolean =>
	(paddock?.service?.together.length ?? 0) > 0;
