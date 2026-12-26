import type { BirthRowError } from '../entities/BirthOrder';

/** What was being asked of the server. */
export type BirthOrderAttempt = 'create' | 'update' | 'issue' | 'register' | 'execute';

/** The server refused the birth order or its calvings, or did not answer. */
export class BirthOrderRejectedError extends Error {
	constructor(
		public readonly attempt: BirthOrderAttempt,
		/** The first thing it said, in its own words; null when it did not answer. */
		public readonly reason: string | null,
		/** The females it refused, cell by cell. */
		public readonly rows: BirthRowError[] = [],
		/** The whole refusal in one sentence. */
		public readonly summary: string | null = null
	) {
		super(reason ?? 'No se pudo guardar la orden de parición');
		this.name = 'BirthOrderRejectedError';
	}
}
