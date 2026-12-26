/** An answer or a decision of the closing is missing. */
export class ClosingIncompleteError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'ClosingIncompleteError';
	}
}

/** The server found females still pending on the closing day. */
export class PendingDiagnosesError extends Error {
	constructor(
		public readonly femaleIds: number[],
		message: string | null
	) {
		super(message ?? 'Faltan diagnósticos para cerrar la orden.');
		this.name = 'PendingDiagnosesError';
	}
}

/** The server refused the closing. */
export class ClosingRejectedError extends Error {
	constructor(
		message: string | null,
		/** A rule of the business said no, against data it could not take or no answer at all. */
		public readonly isBusinessRule: boolean,
		/** Messages by the key of what was sent (`breeding_steps.5.target_batch_id`). */
		public readonly fieldErrors: Record<string, string[]> = {}
	) {
		super(message ?? 'No se pudo cerrar la orden.');
		this.name = 'ClosingRejectedError';
	}
}
