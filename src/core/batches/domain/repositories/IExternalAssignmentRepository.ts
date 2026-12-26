export interface ExternalAssignment {
	caravan_ids: number[];
	target_batch_id: number;
	entry_date?: string;
	observations?: string;
}

export interface IExternalAssignmentRepository {
	/**
	 * Moves purchased animals into an own batch, and answers what the server said of it.
	 * Rejects with `ExternalAssignmentRejectedError`.
	 */
	assignToOwn(assignment: ExternalAssignment): Promise<string | null>;
}
