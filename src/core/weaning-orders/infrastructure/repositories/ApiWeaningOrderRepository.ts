import axiosInstance from '@/utils/axios';
import type {
	EmitWeaningOrderPayload,
	ExecuteWeaningOrderBody,
	RegisterWeaningPayload,
	RegisterWeaningResult,
	WeaningOrder,
	WeaningResult
} from '../../domain/entities/WeaningOrder';
import type { WeaningAttempt } from '../../domain/errors/WeaningErrors';
import type { IWeaningOrderRepository } from '../../domain/repositories/IWeaningOrderRepository';
import { refusalOf } from '../weaningRefusal';

/** Answers what the request carries, or throws the refusal of that attempt. */
const answerOf = async <T>(attempt: WeaningAttempt, request: Promise<{ data: T }>): Promise<T> => {
	try {
		return (await request).data;
	} catch (error) {
		throw refusalOf(error, attempt);
	}
};

export class ApiWeaningOrderRepository implements IWeaningOrderRepository {
	create(order: EmitWeaningOrderPayload): Promise<WeaningOrder> {
		return answerOf('create', axiosInstance.post<WeaningOrder>('/weaning-orders', order));
	}

	update(draftId: number, order: EmitWeaningOrderPayload): Promise<WeaningOrder> {
		return answerOf('update', axiosInstance.put<WeaningOrder>(`/weaning-orders/${draftId}`, order));
	}

	issue(orderId: number): Promise<WeaningOrder> {
		return answerOf('issue', axiosInstance.post<WeaningOrder>(`/weaning-orders/${orderId}/issue`));
	}

	register(weaning: RegisterWeaningPayload): Promise<RegisterWeaningResult> {
		return answerOf('register', axiosInstance.post<RegisterWeaningResult>('/weaning-orders/register', weaning));
	}

	async execute(orderId: number, body: ExecuteWeaningOrderBody = {}): Promise<WeaningResult> {
		const url = `/weaning-orders/${orderId}/execute`;

		return (await answerOf('execute', axiosInstance.post<{ data: WeaningResult }>(url, body))).data;
	}
}
