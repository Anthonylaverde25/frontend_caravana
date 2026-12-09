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
}

/** Which batch a movement of animals leaves empty, and which destination is in no paddock (P7). */
export interface PaddockMovementForecast {
	notices: { batchId: number; batchName: string; paddockId: number; paddockName: string; message: string }[];
	prompts: { batchId: number; batchName: string; lastPaddock: { id: number; name: string } | null }[];
}
