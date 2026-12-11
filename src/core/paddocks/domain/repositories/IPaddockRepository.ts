import { Paddock, PaddockDraft } from '../entities/Paddock';
import { BatchPaddockStay } from '../entities/BatchPaddockStay';
import { PaddockMove, PaddockMovementForecast } from '../entities/PaddockMove';
import { OccupancyOverview } from '../entities/PaddockOccupancy';

export type PaddockMoveSource = 'MANUAL' | 'BATCH_REFILLED';

/** The answer to one group of a move's place review (the same shape as the start of a service). */
export interface MovePlaceDecision {
	group: string;
	action: string;
	destination_batch_id?: number;
	destination_paddock_id?: number;
	reason?: string;
}

export interface IPaddockRepository {
	list(onlyActive: boolean): Promise<Paddock[]>;
	create(draft: PaddockDraft): Promise<Paddock>;
	update(id: number, draft: PaddockDraft): Promise<Paddock>;
	setActive(id: number, active: boolean): Promise<Paddock>;
	occupancy(): Promise<OccupancyOverview>;
	batchHistory(batchId: number): Promise<BatchPaddockStay[]>;
	paddockHistory(paddockId: number): Promise<BatchPaddockStay[]>;
	previewMove(batchId: number, paddockId: number | null, date: string): Promise<PaddockMove>;
	/** bullsStay undefined: the bulls of a served batch follow the default (P22). */
	move(batchId: number, paddockId: number | null, date: string, source: PaddockMoveSource, bullsStay?: boolean, placeDecisions?: MovePlaceDecision[]): Promise<PaddockMove>;
	previewRotation(fromPaddockId: number, toPaddockId: number, batchIds: number[], date: string): Promise<PaddockMove[]>;
	rotate(fromPaddockId: number, toPaddockId: number, batchIds: number[], date: string, bullsStay?: boolean, placeDecisions?: MovePlaceDecision[]): Promise<PaddockMove[]>;
	movementForecast(caravanIds: number[], destinationBatchIds: number[]): Promise<PaddockMovementForecast>;
}
