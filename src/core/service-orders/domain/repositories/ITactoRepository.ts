import type { NotDiagnosedPayload, ScreenDiagnosisPayload } from '../entities/Diagnosis';

/** The tacto of an order. Both calls answer a refusal with `TactoRejectedError`. */
export interface ITactoRepository {
	/** Pregnant and empty females; returns the warnings of the ones conceived outside the service. */
	recordDiagnoses(orderId: number, roundDate: string, diagnoses: ScreenDiagnosisPayload[]): Promise<string[]>;
	/** Females declared without diagnosis (only once the bulls are gone). */
	markNotDiagnosed(orderId: number, roundDate: string, females: NotDiagnosedPayload[]): Promise<void>;
}
