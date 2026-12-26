import type { RegisterTransferResult } from '../../domain/entities/TransferOrder';
import type { ITransferOrderRepository } from '../../domain/repositories/ITransferOrderRepository';
import { type ActivityTransfer, type MovementFacts, movementsOf } from '../../domain/rules/activityTransfer';
import { type AskWeaning, withWeaningAnswer } from '../withWeaningAnswer';

export interface RegisterTransferInput {
	transfer: ActivityTransfer;
	facts: MovementFacts;
	askWeaning: AskWeaning;
	/** Each movement as soon as it is written: the ones after it may still fail. */
	onRegistered: (result: RegisterTransferResult) => void;
}

/**
 * Registers a transfer as one movement per destination activity, in turn. Stops at the first one
 * that fails, and throws its error: the ones before it stand.
 */
export class RegisterTransferUseCase {
	constructor(private readonly repository: ITransferOrderRepository) {}

	/** Answers the ids of the orders, in the order they were written. */
	async execute({ transfer, facts, askWeaning, onRegistered }: RegisterTransferInput): Promise<number[]> {
		const orderIds: number[] = [];

		for (const movement of movementsOf(transfer, facts)) {
			const result = await withWeaningAnswer((type) => this.repository.register(movement, type), askWeaning);

			onRegistered(result);
			orderIds.push(result.order.id);
		}

		return orderIds;
	}
}
