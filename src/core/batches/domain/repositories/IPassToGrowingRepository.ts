import type { PassToGrowingPayload, PassToGrowingResult } from '../entities/PassToGrowing';

export interface IPassToGrowingRepository {
	/** A registered transfer, with its new batch if it has one. A refusal is a `PassToGrowingRejectedError`. */
	pass(sourceBatchId: number, heifers: PassToGrowingPayload): Promise<PassToGrowingResult>;
}
