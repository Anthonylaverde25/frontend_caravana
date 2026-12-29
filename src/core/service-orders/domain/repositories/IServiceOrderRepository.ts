import type { StartBatchServicePayload, StartedBatchService } from '../entities/BatchService';
import type {
	IssuedServiceOrders,
	IssueServiceOrdersPayload,
	RegisterServiceOrdersPayload,
	AddBullsPayload,
	AddBullsReview,
	ReplaceBullPayload,
	RetireBullPayload,
	SavedServiceOrder,
	StartPlannedPayload,
	UpdatePlannedPayload
} from '../entities/ServiceOrderPayloads';

/** The start of a service and the changes of a running one. A refusal is a `ServiceOrderRejectedError`. */
export interface IServiceOrderRepository {
	/** One order per batch, all or none: started, or planned when its day is ahead. */
	issue(orders: IssueServiceOrdersPayload): Promise<IssuedServiceOrders>;
	/** A service on a batch, started from the batch itself or from its paddock. */
	startOnBatch(batchId: number, service: StartBatchServicePayload): Promise<StartedBatchService>;
	/** Publishes the printed sheet of the order. Answers its link. */
	uploadSheet(orderId: number, pdf: Blob, fileName: string): Promise<string>;
	/** Services that already ended in the field. */
	register(orders: RegisterServiceOrdersPayload): Promise<SavedServiceOrder[]>;
	/** Returns the warnings of the start. */
	startPlanned(orderId: number, start: StartPlannedPayload): Promise<string[]>;
	/** Returns the warnings of the plan as it is left. */
	updatePlanned(orderId: number, plan: UpdatePlannedPayload): Promise<string[]>;
	replaceBull(orderId: number, replacement: ReplaceBullPayload): Promise<void>;
	/** Takes a bull out without another one; returns its warning, if any. */
	retireBull(orderId: number, retirement: RetireBullPayload): Promise<string | null>;
	/** What would happen if the bulls entered, without writing. */
	reviewAddedBulls(orderId: number, entry: AddBullsPayload): Promise<AddBullsReview>;
	addBulls(orderId: number, entry: AddBullsPayload): Promise<void>;
}
