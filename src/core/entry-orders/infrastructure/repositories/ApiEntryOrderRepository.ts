import axiosInstance from '@/utils/axios';
import type { EntryOrderResult } from '../../domain/entities/EntryOrder';
import type {
	LoadDtePayload,
	ReceivePayload,
	RegisterEntryPayload,
	RegisterTripPayload
} from '../../domain/entities/EntryOrderPayloads';
import type { EntryOrderAttempt } from '../../domain/errors/EntryOrderErrors';
import type { IEntryOrderRepository } from '../../domain/repositories/IEntryOrderRepository';
import { refusalOf } from '../entryOrderRefusal';

/** Answers what the request carries, or throws the refusal of that attempt. */
const answerOf = async (
	attempt: EntryOrderAttempt,
	request: Promise<{ data: EntryOrderResult }>
): Promise<EntryOrderResult> => {
	try {
		return (await request).data;
	} catch (error) {
		throw refusalOf(error, attempt);
	}
};

export class ApiEntryOrderRepository implements IEntryOrderRepository {
	loadDte(orderId: number, dte: LoadDtePayload): Promise<EntryOrderResult> {
		return answerOf('loadDte', axiosInstance.post(`/entry-orders/${orderId}/dtes`, dte));
	}

	attachDocument(orderId: number, dteId: number, dte: LoadDtePayload): Promise<EntryOrderResult> {
		return answerOf('attachDocument', axiosInstance.put(`/entry-orders/${orderId}/dtes/${dteId}/document`, dte));
	}

	receive(orderId: number, reception: ReceivePayload): Promise<EntryOrderResult> {
		return answerOf('receive', axiosInstance.post(`/entry-orders/${orderId}/receive`, reception));
	}

	register(entry: RegisterEntryPayload): Promise<EntryOrderResult> {
		return answerOf('register', axiosInstance.post('/entry-orders/register', entry));
	}

	registerTrip(orderId: number, trip: RegisterTripPayload): Promise<EntryOrderResult> {
		return answerOf('registerTrip', axiosInstance.post(`/entry-orders/${orderId}/trips`, trip));
	}
}
