/** What was being asked of the server. */
export type EntryOrderAttempt = 'loadDte' | 'attachDocument' | 'receive' | 'register' | 'registerTrip';

/** Something said about the header of a DTE or of its reception: its number, its date, its head. */
export interface DteHeaderError {
	field: string;
	code: string;
	message: string;
}

/** Something said about one of the animals sent, by its place in the list. */
export interface DteRowError extends DteHeaderError {
	row: number;
	/** A written breed, coat or category that fits several lines, or none: what it could say. */
	candidates?: string[];
}

/** The server refused a DTE or its reception, or did not answer. */
export class EntryOrderRejectedError extends Error {
	constructor(
		public readonly attempt: EntryOrderAttempt,
		/** The first thing it said, in its own words; null when it did not answer. */
		public readonly reason: string | null,
		/** The header fields it refused. */
		public readonly headers: DteHeaderError[] = [],
		/** The animals it refused by a rule of the reception. */
		public readonly rows: DteRowError[] = [],
		/** Every cell it refused: those animals, and the values out of range. */
		public readonly cells: DteRowError[] = rows,
		/** The whole refusal in one sentence. */
		public readonly summary: string | null = null
	) {
		super(reason ?? 'No se pudo guardar la orden de ingreso');
		this.name = 'EntryOrderRejectedError';
	}
}
