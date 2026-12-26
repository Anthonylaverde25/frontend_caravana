import type { CloseServiceOrderDiagnosisResult } from '../../domain/entities/Closing';
import { ClosingIncompleteError } from '../../domain/errors/ClosingErrors';
import type { IServiceOrderClosingRepository } from '../../domain/repositories/IServiceOrderClosingRepository';
import { type ServiceClosing, buildClosePayload, closingProblem } from '../../domain/rules/closing';

/**
 * "Cerrar orden": checks that every question and decision has its answer and closes the order.
 * The missing verdicts, the bulls and the step to Cría go in one request: all of it or nothing.
 */
export class CloseServiceOrderUseCase {
	constructor(private readonly repository: IServiceOrderClosingRepository) {}

	async execute(orderId: number, closing: ServiceClosing): Promise<CloseServiceOrderDiagnosisResult> {
		const problem = closingProblem(closing);

		if (problem !== null) throw new ClosingIncompleteError(problem);

		return this.repository.close(orderId, buildClosePayload(closing));
	}
}
