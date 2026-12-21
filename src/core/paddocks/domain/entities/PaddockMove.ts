import { PaddockKind } from './Paddock';

export interface PaddockBatchRef {
	id: number;
	name: string;
	heads: number;
}

/** What a move does (preview) or did: from, to, with whom it shares and the warnings. */
export interface PaddockMove {
	batch: PaddockBatchRef;
	date: string;
	from: { paddockId: number; paddockName: string | null; enteredOn: string; days: number } | null;
	/** null = taken out of every paddock. */
	to: { id: number; name: string; kind: PaddockKind } | null;
	sharesWith: PaddockBatchRef[];
	/** Informative: they never stop the move. */
	warnings: string[];
	/** The service order whose bulls are with the batch: the screen asks whether they go (P22). */
	service: PaddockMoveService | null;
	/**
	 * Two services' bulls in the target paddock and none of them with this batch: which one it joins.
	 * orderId null = not chosen yet; the prompt says so.
	 */
	joinChoice: { orderId: number | null; prompt: string | null; options: { orderId: number; code: string; bulls: string[] }[] } | null;
	/** Bulls an ended service left in the target paddock: a new order with this batch is proposed, never assumed. */
	loneBulls: { orderId: number; code: string; endedOn: string; bulls: { id: number; tag: string }[] } | null;
}

/** Bulls of each side when two services split up: by default each order keeps its own. */
export interface PaddockMoveSeparation {
	orderId: number;
	code: string;
	ownBulls: { id: number; tag: string }[];
	otherBulls: { id: number; tag: string }[];
	/** Day the juntada began. */
	joinedOn: string | null;
	/** It began the day of this move: splitting up asks whether they were together at all. */
	sameDay: boolean;
}

/** Another order's bulls in the target paddock: if the bulls go, both services stay together (a juntada). */
export interface PaddockMoveJoining {
	orderId: number;
	code: string;
	message: string;
	heiferWarnings: string[];
}

export interface PaddockMoveService {
	orderId: number;
	code: string;
	/** The batches the order serves today. */
	servedBatches: { id: number; name: string | null }[];
	/** The bulls go when every served batch moves; otherwise they stay with the rest. */
	bullsGoByDefault: boolean;
	joinings: PaddockMoveJoining[];
	/** The orders whose bulls share the paddock now: if the bulls go, the services split up. */
	separation: PaddockMoveSeparation[];
}

/** Which batch a movement of animals leaves empty, and which destination is in no paddock (P7). */
export interface PaddockMovementForecast {
	notices: { batchId: number; batchName: string; paddockId: number; paddockName: string; message: string }[];
	prompts: { batchId: number; batchName: string; lastPaddock: { id: number; name: string } | null }[];
}
