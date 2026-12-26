/** The movement parts mothers from their calves, and nobody said how they are weaned. */
export class MotherCalfSeparationError extends Error {
	constructor(
		/** It names the pairs. */
		message: string,
		/** The refusal as it arrived, for who shows it as one more error of its form. */
		public readonly refusal?: unknown
	) {
		super(message);
		this.name = 'MotherCalfSeparationError';
	}
}

/** The server refused the transfer. */
export class TransferRejectedError extends Error {
	constructor(
		/** What it said, in its own words; null when it did not answer. */
		public readonly reason: string | null,
		/** Messages of the animals it names by their tag. */
		public readonly byTag: Record<string, string[]> = {},
		/** Messages of the animals whose data it could not take. */
		public readonly byCaravan: Record<number, string[]> = {}
	) {
		super(reason ?? 'No se pudo registrar la transferencia');
		this.name = 'TransferRejectedError';
	}
}
