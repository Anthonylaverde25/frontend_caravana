import axiosInstance from '@/utils/axios';
import type {
	BirthOrder,
	BirthResult,
	EmitBirthOrderPayload,
	ExecuteBirthOrderBody,
	RegisterBirthsPayload,
	RegisterBirthsResult
} from '../../domain/entities/BirthOrder';
import type { BirthOrderAttempt } from '../../domain/errors/BirthOrderErrors';
import type { IBirthOrderRepository } from '../../domain/repositories/IBirthOrderRepository';
import { refusalOf } from '../birthOrderRefusal';

/** Answers what the request carries, or throws the refusal of that attempt. */
const answerOf = async <T>(attempt: BirthOrderAttempt, request: Promise<{ data: T }>): Promise<T> => {
	try {
		return (await request).data;
	} catch (error) {
		throw refusalOf(error, attempt);
	}
};

export class ApiBirthOrderRepository implements IBirthOrderRepository {
	create(order: EmitBirthOrderPayload): Promise<BirthOrder> {
		return answerOf('create', axiosInstance.post<BirthOrder>('/birth-orders', order));
	}

	update(draftId: number, order: EmitBirthOrderPayload): Promise<BirthOrder> {
		return answerOf('update', axiosInstance.put<BirthOrder>(`/birth-orders/${draftId}`, order));
	}

	issue(orderId: number): Promise<BirthOrder> {
		return answerOf('issue', axiosInstance.post<BirthOrder>(`/birth-orders/${orderId}/issue`));
	}

	register(births: RegisterBirthsPayload): Promise<RegisterBirthsResult> {
		return answerOf('register', axiosInstance.post<RegisterBirthsResult>('/birth-orders/register', births));
	}

	async execute(orderId: number, round: ExecuteBirthOrderBody): Promise<BirthResult> {
		const url = `/birth-orders/${orderId}/execute`;

		return (await answerOf('execute', axiosInstance.post<{ data: BirthResult }>(url, round))).data;
	}
}
