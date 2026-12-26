/** The server refused to pass the heifers, or did not answer. */
export class PassToGrowingRejectedError extends Error {
	constructor(
		/** What it said, in its own words; null when it did not answer. */
		public readonly reason: string | null,
		/** The first message of each field sent (`target_batch_id`, `new_batch.name`). */
		public readonly byField: Record<string, string> = {}
	) {
		super(reason ?? 'No se pudieron pasar las vaquillonas.');
		this.name = 'PassToGrowingRejectedError';
	}
}
