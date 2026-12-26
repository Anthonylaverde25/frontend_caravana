/** The purchased animals did not go into the own batch. */
export class ExternalAssignmentRejectedError extends Error {
	constructor(
		/** What the server said, in its own words; null when it did not answer. */
		public readonly reason: string | null
	) {
		super(reason ?? 'No se pudieron asignar las caravanas.');
		this.name = 'ExternalAssignmentRejectedError';
	}
}
