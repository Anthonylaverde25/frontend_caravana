import axiosInstance from '@/utils/axios';
import type { OrderWhatsAppSharePayload } from '@/components/orders/ShareOrderWhatsAppDialog';
import {
	PaddockWeighingCompositionRow,
	RegisterBatchWeighingPayload,
	RegisterPaddockWeighingPayload,
	WeighingOrder
} from '../../domain/entities/Weighing';

export class ApiWeighingOrderRepository {
	async getById(id: number): Promise<WeighingOrder> {
		const response = await axiosInstance.get<WeighingOrder>(`/weighing-orders/${id}`);
		return response.data;
	}

	async registerBatchWeighing(payload: RegisterBatchWeighingPayload): Promise<WeighingOrder> {
		const response = await axiosInstance.post<WeighingOrder>('/weighing-orders/register-batch', payload);
		return response.data;
	}

	async registerPaddockWeighing(paddockId: number, payload: RegisterPaddockWeighingPayload): Promise<WeighingOrder> {
		const response = await axiosInstance.post<WeighingOrder>(`/paddocks/${paddockId}/weighings`, payload);
		return response.data;
	}

	async paddockComposition(paddockId: number): Promise<PaddockWeighingCompositionRow[]> {
		const response = await axiosInstance.get<PaddockWeighingCompositionRow[]>(
			`/paddocks/${paddockId}/weighing-composition`
		);
		return response.data;
	}

	async listByBatch(batchId: number): Promise<WeighingOrder[]> {
		const response = await axiosInstance.get<WeighingOrder[]>(`/batches/${batchId}/weighing-orders`);
		return response.data;
	}

	async assign(id: number, employeeId: number | null): Promise<WeighingOrder> {
		const response = await axiosInstance.patch<WeighingOrder>(`/weighing-orders/${id}/assignee`, {
			employee_id: employeeId
		});
		return response.data;
	}

	async getWhatsAppShare(id: number, employeeId?: number | null): Promise<OrderWhatsAppSharePayload> {
		const response = await axiosInstance.get<OrderWhatsAppSharePayload>(`/weighing-orders/${id}/whatsapp-share`, {
			params: employeeId != null ? { employee_id: employeeId } : undefined
		});
		return response.data;
	}

	async recordWhatsAppNotification(id: number, employeeId: number): Promise<WeighingOrder> {
		const response = await axiosInstance.post<WeighingOrder>(`/weighing-orders/${id}/whatsapp-notified`, {
			employee_id: employeeId
		});
		return response.data;
	}
}
