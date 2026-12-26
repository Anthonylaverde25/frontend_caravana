/** The server refused an event of the herd (a death, a castration, a new category…), or did not answer. */
export class CaravanEventRejectedError extends Error {
	constructor(
		/** What it said, in its own words; null when it did not answer. */
		public readonly reason: string | null,
		/** Messages by the field sent (`items.2.caravan_id`, `caravan_ids.0`, `occurred_on`). */
		public readonly fieldErrors: Record<string, string[]> = {}
	) {
		super(reason ?? 'No se pudo registrar el cambio en la hacienda.');
		this.name = 'CaravanEventRejectedError';
	}
}
