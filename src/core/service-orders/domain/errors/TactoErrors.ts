/** The round cannot be sent as it is: a message, and the rows that cause it when there are any. */
export class TactoIncompleteError extends Error {
	constructor(
		message: string,
		/** Message per female; null when no row is to blame. */
		public readonly byFemale: Record<number, string> | null
	) {
		super(message);
		this.name = 'TactoIncompleteError';
	}
}

/** The server refused the round. */
export class TactoRejectedError extends Error {
	constructor(
		/** What it said, in its own words; null when it did not answer. */
		public readonly reason: string | null,
		public readonly byFemale: Record<number, string> = {}
	) {
		super(reason ?? 'Error al registrar los diagnósticos.');
		this.name = 'TactoRejectedError';
	}
}
