/** The image of a document could not be read. */
export class FiscalImageNotReadError extends Error {
	constructor(
		/** What the server objected to; null when it did not answer. */
		public readonly reason: string | null,
		/** The person gave the reading up: there is nothing to tell them. */
		public readonly cancelled = false
	) {
		super(reason ?? 'No se pudo leer la imagen.');
		this.name = 'FiscalImageNotReadError';
	}
}
