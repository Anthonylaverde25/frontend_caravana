/** The invitation, or its acceptance, was refused. */
export class InvitationRejectedError extends Error {
	constructor(
		/** What the server said, in its own words; null when it did not answer. */
		public readonly reason: string | null
	) {
		super(reason ?? 'La invitación fue rechazada.');
		this.name = 'InvitationRejectedError';
	}
}
