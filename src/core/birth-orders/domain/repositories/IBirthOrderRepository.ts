import type {
	BirthOrder,
	BirthResult,
	EmitBirthOrderPayload,
	ExecuteBirthOrderBody,
	RegisterBirthsPayload,
	RegisterBirthsResult
} from '../entities/BirthOrder';

/** Where birth orders are written. Every method throws BirthOrderRejectedError when refused. */
export interface IBirthOrderRepository {
	/** A draft, or an order already issued. */
	create(order: EmitBirthOrderPayload): Promise<BirthOrder>;

	update(draftId: number, order: EmitBirthOrderPayload): Promise<BirthOrder>;

	/** Draft → issued: from here it holds its females and can be printed and executed. */
	issue(orderId: number): Promise<BirthOrder>;

	/** Calvings that already happened: each one goes to the order of its season. All or nothing. */
	register(births: RegisterBirthsPayload): Promise<RegisterBirthsResult>;

	/** One round of an open order. All or nothing. */
	execute(orderId: number, round: ExecuteBirthOrderBody): Promise<BirthResult>;
}
