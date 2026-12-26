/** The server refused the act, or the link to sign it. */
export class EvaluationSheetRejectedError extends Error {
	/** `reason` is what the server said, when it said something. */
	constructor(readonly reason: string | null) {
		super(reason ?? 'Evaluation sheet rejected');
		this.name = 'EvaluationSheetRejectedError';
	}
}
