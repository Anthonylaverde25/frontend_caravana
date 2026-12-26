import type { WeaningRowProblem } from '../entities/WeaningOrder';

/** What was being asked of the server. */
export type WeaningAttempt = 'create' | 'update' | 'issue' | 'register' | 'execute';

/** A calf the server refused, by its tag, in the words of the server. */
export interface RefusedCalf {
	tag: string;
	problems: WeaningRowProblem[];
}

/** The server refused the weaning, or did not answer. */
export class WeaningRejectedError extends Error {
	constructor(
		public readonly attempt: WeaningAttempt,
		/** The first thing it said, in its own words; null when it did not answer. */
		public readonly reason: string | null,
		public readonly calves: RefusedCalf[] = [],
		/** The whole refusal in one sentence, naming every calf. */
		public readonly summary: string | null = null
	) {
		super(reason ?? 'No se pudo guardar el destete');
		this.name = 'WeaningRejectedError';
	}
}
