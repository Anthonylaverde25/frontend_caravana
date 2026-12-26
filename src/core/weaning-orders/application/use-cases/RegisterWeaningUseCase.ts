import type { WeaningDeclaration } from '../../domain/entities/WeaningDeclaration';
import type { RegisterWeaningResult, WeaningResult } from '../../domain/entities/WeaningOrder';
import type { IWeaningOrderRepository } from '../../domain/repositories/IWeaningOrderRepository';
import { executeBodyOf, registerPayloadOf } from '../../domain/rules/weaningPayloads';

/** The order the weaning is in, and what the server answered of each way of writing it. */
export type RegisteredWeaning =
	| { orderId: number; registered: RegisterWeaningResult; executed: null }
	| { orderId: number; registered: null; executed: WeaningResult };

/**
 * Writes a weaning that already happened. Calves that come from an open order execute that order;
 * any others are registered with an order of their own, born executed.
 */
export class RegisterWeaningUseCase {
	constructor(private readonly repository: IWeaningOrderRepository) {}

	async execute(declaration: WeaningDeclaration): Promise<RegisteredWeaning> {
		const source = declaration.sourceOrder;

		if (source) {
			const executed = await this.repository.execute(source.id, executeBodyOf(declaration));

			return { orderId: source.id, registered: null, executed };
		}

		const registered = await this.repository.register(registerPayloadOf(declaration));

		return { orderId: registered.order.id, registered, executed: null };
	}
}
