import type { EntryOrderResult } from '../entities/EntryOrder';
import type {
	LoadDtePayload,
	ReceivePayload,
	RegisterEntryPayload,
	RegisterTripPayload
} from '../entities/EntryOrderPayloads';

/** Where the DTEs of a purchase and their receptions are written. A refusal is an `EntryOrderRejectedError`. */
export interface IEntryOrderRepository {
	/** "Cargar DTE": its head are in transit from now on. */
	loadDte(orderId: number, dte: LoadDtePayload): Promise<EntryOrderResult>;
	/** The paper of head that moved without it. */
	attachDocument(orderId: number, dteId: number, dte: LoadDtePayload): Promise<EntryOrderResult>;
	/** The animals of a DTE arrived. */
	receive(orderId: number, reception: ReceivePayload): Promise<EntryOrderResult>;
	/** "Registrar ingreso": the purchase, its DTE and its animals at once. */
	register(entry: RegisterEntryPayload): Promise<EntryOrderResult>;
	/** "Registrar viaje": another truck of a purchase on record. */
	registerTrip(orderId: number, trip: RegisterTripPayload): Promise<EntryOrderResult>;
}
