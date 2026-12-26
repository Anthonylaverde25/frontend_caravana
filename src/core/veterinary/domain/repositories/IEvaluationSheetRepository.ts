import type {
	DiagnosticProtocol,
	IssuedPortalToken,
	IssueVeterinaryPortalTokenInput,
	RegisterEvaluationSheetInput
} from '../VeterinaryTypes';

/** Both calls throw EvaluationSheetRejectedError when they are refused. */
export interface IEvaluationSheetRepository {
	/** A whole chute session in a single request: one transaction, one extraction act. */
	issueAct(input: RegisterEvaluationSheetInput): Promise<DiagnosticProtocol>;
	issueSignatureLink(input: IssueVeterinaryPortalTokenInput): Promise<IssuedPortalToken>;
}
