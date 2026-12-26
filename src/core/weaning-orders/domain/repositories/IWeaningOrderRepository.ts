import type {
	EmitWeaningOrderPayload,
	ExecuteWeaningOrderBody,
	RegisterWeaningPayload,
	RegisterWeaningResult,
	WeaningOrder,
	WeaningResult
} from '../entities/WeaningOrder';

/** Where weanings are written. Every method throws WeaningRejectedError when refused. */
export interface IWeaningOrderRepository {
	/** A draft, or an order already issued. */
	create(order: EmitWeaningOrderPayload): Promise<WeaningOrder>;

	update(draftId: number, order: EmitWeaningOrderPayload): Promise<WeaningOrder>;

	/** Draft → issued: from here it commits calves and can be printed and executed. */
	issue(orderId: number): Promise<WeaningOrder>;

	/** Writes a weaning that already happened: its order is born executed. */
	register(weaning: RegisterWeaningPayload): Promise<RegisterWeaningResult>;

	/** Weans pending calves of an open order; without a body, all of them as planned. */
	execute(orderId: number, body?: ExecuteWeaningOrderBody): Promise<WeaningResult>;
}
