/** The server refused something about a sale of livestock, or did not answer. */
export class ExitOrderRejectedError extends Error {
	constructor(
		/** What it said, in its own words; null when it did not answer. */
		public readonly reason: string | null,
		/** Messages by the field sent (`lines.2.weight_kg`, `caravan_ids.0`, `dte_number`). */
		public readonly fieldErrors: Record<string, string[]> = {}
	) {
		super(reason ?? 'No se pudo guardar el egreso.');
		this.name = 'ExitOrderRejectedError';
	}

	/** The first thing to say: the objection to a field before the general message. */
	get firstReason(): string | null {
		return Object.values(this.fieldErrors)[0]?.[0] ?? this.reason;
	}
}
