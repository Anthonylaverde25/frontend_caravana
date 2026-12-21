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

/**
 * Answers of a move that only a juntada asks (two services in one paddock): which service a batch
 * without bulls joins, and which bulls go when two services split up.
 */
export interface MoveJoinAnswers {
	joinOrderId?: number | null;
	bullIdsGoing?: number[];
	/** A juntada split up the day it began: whether they were together (true) or it was a loading mistake. */
	sameDayTogether?: boolean | null;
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
	move(batchId: number, paddockId: number | null, date: string, source: PaddockMoveSource, bullsStay?: boolean, placeDecisions?: MovePlaceDecision[], join?: MoveJoinAnswers): Promise<PaddockMove>;
	previewRotation(fromPaddockId: number, toPaddockId: number, batchIds: number[], date: string): Promise<PaddockMove[]>;
	rotate(fromPaddockId: number, toPaddockId: number, batchIds: number[], date: string, bullsStay?: boolean, placeDecisions?: MovePlaceDecision[], join?: MoveJoinAnswers): Promise<PaddockMove[]>;
	previewBring(paddockId: number, batchIds: number[], date: string): Promise<PaddockMove[]>;
	/** Batches that are in no paddock enter this one together, all or none. */
	bring(paddockId: number, batchIds: number[], date: string, placeDecisions: MovePlaceDecision[], bullsStay?: boolean, join?: MoveJoinAnswers): Promise<PaddockMove[]>;
	movementForecast(caravanIds: number[], destinationBatchIds: number[]): Promise<PaddockMovementForecast>;
}
