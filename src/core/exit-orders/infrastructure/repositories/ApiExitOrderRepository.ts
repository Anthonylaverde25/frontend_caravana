import axiosInstance from '@/utils/axios';
import type { ExitOrder, ExitSaleVoidPreview } from '../../domain/entities/ExitOrder';
import type {
	CloseExitOrderPayload,
	ExecuteExitOrderPayload,
	ExitDtePayload,
	ExitLineDeathPayload,
	IssueExitOrderPayload,
	RegisterExitPayload,
	VoidExitSalePayload
} from '../../domain/entities/ExitOrderPayloads';
import { ExitOrderRejectedError } from '../../domain/errors/ExitOrderErrors';
import type { IExitOrderRepository } from '../../domain/repositories/IExitOrderRepository';

interface ApiErrorBody {
	message?: string;
	errors?: Record<string, string[]>;
}

/** What the request answers, or the refusal it ended in. */
const answerOf = async <T>(request: Promise<{ data: T }>): Promise<T> => {
	try {
		return (await request).data;
	} catch (error) {
		const body = (error as { response?: { data?: ApiErrorBody } } | null)?.response?.data;

		throw new ExitOrderRejectedError(body?.message ?? null, body?.errors);
	}
};

export class ApiExitOrderRepository implements IExitOrderRepository {
	issue(order: IssueExitOrderPayload): Promise<ExitOrder> {
		return answerOf(axiosInstance.post('/exit-orders', order));
	}

	update(orderId: number, order: IssueExitOrderPayload): Promise<ExitOrder> {
		return answerOf(axiosInstance.put(`/exit-orders/${orderId}`, order));
	}

	execute(orderId: number, load: ExecuteExitOrderPayload): Promise<ExitOrder> {
		return answerOf(axiosInstance.post(`/exit-orders/${orderId}/execute`, load));
	}

	register(sale: RegisterExitPayload): Promise<ExitOrder> {
		return answerOf(axiosInstance.post('/exit-orders/register', sale));
	}

	close(orderId: number, { reason, completed_by_employee_id }: CloseExitOrderPayload): Promise<ExitOrder> {
		return answerOf(
			axiosInstance.post(`/exit-orders/${orderId}/close`, {
				reason,
				...(completed_by_employee_id !== undefined ? { completed_by_employee_id } : {})
			})
		);
	}

	assign(orderId: number, employeeId: number | null): Promise<ExitOrder> {
		return answerOf(axiosInstance.patch(`/exit-orders/${orderId}/assignee`, { employee_id: employeeId }));
	}

	recordWhatsAppNotice(orderId: number, employeeId: number): Promise<ExitOrder> {
		return answerOf(axiosInstance.post(`/exit-orders/${orderId}/whatsapp-notified`, { employee_id: employeeId }));
	}

	cancel(orderId: number, reason: string): Promise<ExitOrder> {
		return answerOf(axiosInstance.post(`/exit-orders/${orderId}/cancel`, { reason }));
	}

	voidPreview(orderId: number): Promise<ExitSaleVoidPreview> {
		return answerOf(axiosInstance.get(`/exit-orders/${orderId}/void-preview`));
	}

	voidSale(orderId: number, voiding: VoidExitSalePayload): Promise<ExitOrder> {
		return answerOf(axiosInstance.post(`/exit-orders/${orderId}/void`, voiding));
	}

	addDte(orderId: number, dte: ExitDtePayload): Promise<ExitOrder> {
		return answerOf(axiosInstance.post(`/exit-orders/${orderId}/dtes`, dte));
	}

	async removeDte(orderId: number, dteId: number): Promise<void> {
		await answerOf(axiosInstance.delete(`/exit-orders/${orderId}/dtes/${dteId}`));
	}

	registerDeath(orderId: number, caravanId: number, death: ExitLineDeathPayload): Promise<ExitOrder> {
		return answerOf(axiosInstance.post(`/exit-orders/${orderId}/animals/${caravanId}/death`, death));
	}
}
