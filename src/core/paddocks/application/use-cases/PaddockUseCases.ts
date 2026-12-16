import { Paddock, PaddockDraft } from '../../domain/entities/Paddock';
import { PaddockMove } from '../../domain/entities/PaddockMove';
import { IPaddockRepository, MoveJoinAnswers, MovePlaceDecision, PaddockMoveSource } from '../../domain/repositories/IPaddockRepository';

/** Name, code, hectares and kind, unique per company: the backend answers each field. */
export class SavePaddockUseCase {
	constructor(private repository: IPaddockRepository) {}

	execute(id: number | null, draft: PaddockDraft): Promise<Paddock> {
		return id === null ? this.repository.create(draft) : this.repository.update(id, draft);
	}
}

/** Archives or reactivates; one with batches inside is refused by the backend. */
export class SetPaddockActiveUseCase {
	constructor(private repository: IPaddockRepository) {}

	execute(id: number, active: boolean): Promise<Paddock> {
		return this.repository.setActive(id, active);
	}
}

/** A batch to another paddock (null = out of every paddock) on a date not in the future. */
export class MoveBatchToPaddockUseCase {
	constructor(private repository: IPaddockRepository) {}

	preview(batchId: number, paddockId: number | null, date: string): Promise<PaddockMove> {
		return this.repository.previewMove(batchId, paddockId, date);
	}

	execute(
		batchId: number,
		paddockId: number | null,
		date: string,
		source: PaddockMoveSource = 'MANUAL',
		bullsStay?: boolean,
		placeDecisions?: MovePlaceDecision[],
		join?: MoveJoinAnswers
	): Promise<PaddockMove> {
		return this.repository.move(batchId, paddockId, date, source, bullsStay, placeDecisions, join);
	}
}

/** The chosen batches of a paddock to another one, together, on the same date (P21). */
export class RotatePaddockUseCase {
	constructor(private repository: IPaddockRepository) {}

	preview(fromPaddockId: number, toPaddockId: number, batchIds: number[], date: string): Promise<PaddockMove[]> {
		return this.repository.previewRotation(fromPaddockId, toPaddockId, batchIds, date);
	}

	execute(
		fromPaddockId: number,
		toPaddockId: number,
		batchIds: number[],
		date: string,
		bullsStay?: boolean,
		placeDecisions?: MovePlaceDecision[],
		join?: MoveJoinAnswers
	): Promise<PaddockMove[]> {
		return this.repository.rotate(fromPaddockId, toPaddockId, batchIds, date, bullsStay, placeDecisions, join);
	}
}

/** Batches that are in no paddock enter the chosen one together, on the same date. */
export class BringBatchesToPaddockUseCase {
	constructor(private repository: IPaddockRepository) {}

	preview(paddockId: number, batchIds: number[], date: string): Promise<PaddockMove[]> {
		return this.repository.previewBring(paddockId, batchIds, date);
	}

	execute(
		paddockId: number,
		batchIds: number[],
		date: string,
		placeDecisions: MovePlaceDecision[],
		bullsStay?: boolean,
		join?: MoveJoinAnswers
	): Promise<PaddockMove[]> {
		return this.repository.bring(paddockId, batchIds, date, placeDecisions, bullsStay, join);
	}
}
