import { EvaluationSheetRejectedError } from '../../domain/errors/EvaluationSheetErrors';
import type { IEvaluationSheetRepository } from '../../domain/repositories/IEvaluationSheetRepository';
import type { IssueVeterinaryPortalTokenInput, RegisterEvaluationSheetInput } from '../../domain/VeterinaryTypes';
import { type ApiVeterinaryRepository, veterinaryRepository } from './ApiVeterinaryRepository';

async function answerOf<T>(request: Promise<T>): Promise<T> {
	try {
		return await request;
	} catch (error) {
		const { message } = (error as { response?: { data?: { message?: string } } })?.response?.data ?? {};
		throw new EvaluationSheetRejectedError(message ?? null);
	}
}

export class ApiEvaluationSheetRepository implements IEvaluationSheetRepository {
	constructor(private readonly veterinary: ApiVeterinaryRepository = veterinaryRepository) {}

	issueAct(input: RegisterEvaluationSheetInput) {
		return answerOf(this.veterinary.registerEvaluationSheet(input));
	}

	issueSignatureLink(input: IssueVeterinaryPortalTokenInput) {
		return answerOf(this.veterinary.issuePortalToken(input));
	}
}
