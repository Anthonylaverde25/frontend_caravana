/** The server refused to start, register or change a service, or did not answer. */
export class ServiceOrderRejectedError extends Error {
	constructor(
		/** What it said, in its own words; null when it did not answer. */
		public readonly reason: string | null,
		/** Messages by the field sent (`lots.0.male_caravan_ids`, `place_decisions.{group}`). */
		public readonly fieldErrors: Record<string, string[]> = {}
	) {
		super(reason ?? 'No se pudo guardar la orden de servicio.');
		this.name = 'ServiceOrderRejectedError';
	}
}
