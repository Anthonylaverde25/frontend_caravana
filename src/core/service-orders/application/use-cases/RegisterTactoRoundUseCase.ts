import type { DiagnosisFemale } from '../../domain/entities/Diagnosis';
import { TactoRejectedError } from '../../domain/errors/TactoErrors';
import type { ITactoRepository } from '../../domain/repositories/ITactoRepository';
import { type DiagnosisEntryState, toPayload } from '../../domain/rules/diagnosisEntry';
import { rowsOfRound } from '../../domain/rules/tactoRound';

export interface TactoRoundInput {
	orderId: number;
	roundDate: string;
	females: DiagnosisFemale[];
	entries: DiagnosisEntryState;
}

export interface TactoRoundResult {
	/** Females recorded in the round. */
	registered: number;
	/** Females whose months place the conception outside the service. */
	warnings: string[];
}

/**
 * "Registrar diagnósticos": checks the round and records it, first the diagnosed females and then
 * the ones without diagnosis. They are two requests: when the second one is refused, the first
 * one stands.
 */
export class RegisterTactoRoundUseCase {
	constructor(private readonly repository: ITactoRepository) {}

	async execute({ orderId, roundDate, females, entries }: TactoRoundInput): Promise<TactoRoundResult> {
		const rows = rowsOfRound('round', females, entries, roundDate);
		const { diagnoses, notDiagnosed } = toPayload(rows);

		try {
			const warnings =
				diagnoses.length > 0 ? await this.repository.recordDiagnoses(orderId, roundDate, diagnoses) : [];

			if (notDiagnosed.length > 0) await this.repository.markNotDiagnosed(orderId, roundDate, notDiagnosed);

			return { registered: Object.keys(rows).length, warnings };
		} catch (error) {
			throw error instanceof TactoRejectedError ? namingItsFemales(error, females) : error;
		}
	}
}

/** A refusal that names no row may name the caravan in its message: it is hers then. */
function namingItsFemales(error: TactoRejectedError, females: DiagnosisFemale[]): TactoRejectedError {
	const { reason, byFemale } = error;

	if (reason === null || Object.keys(byFemale).length > 0) return error;

	const named = females.filter((female) => reason.includes(female.identification));

	return new TactoRejectedError(
		reason,
		Object.fromEntries(named.map((female) => [female.female_caravan_id, reason]))
	);
}
