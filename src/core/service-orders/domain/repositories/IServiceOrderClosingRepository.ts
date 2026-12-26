import type {
	CloseServiceOrderDiagnosisPayload,
	CloseServiceOrderDiagnosisResult,
	ClosingQuestions
} from '../entities/Closing';
import type { ScreenDiagnosisPayload } from '../entities/Diagnosis';

export interface IServiceOrderClosingRepository {
	/** What the closing would ask with the verdicts recorded and these ones. Nothing is saved. */
	questionsOf(orderId: number, closingDate: string, diagnoses: ScreenDiagnosisPayload[]): Promise<ClosingQuestions>;
	/** Answers a refusal with `PendingDiagnosesError` or `ClosingRejectedError`. */
	close(orderId: number, closing: CloseServiceOrderDiagnosisPayload): Promise<CloseServiceOrderDiagnosisResult>;
}
