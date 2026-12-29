import axiosInstance from '@/utils/axios';
import type { StartBatchServicePayload, StartedBatchService } from '../../domain/entities/BatchService';
import type {
	AddBullsPayload,
	AddBullsReview,
	IssuedServiceOrders,
	IssueServiceOrdersPayload,
	RegisterServiceOrdersPayload,
	ReplaceBullPayload,
	RetireBullPayload,
	SavedServiceOrder,
	StartPlannedPayload,
	UpdatePlannedPayload
} from '../../domain/entities/ServiceOrderPayloads';
import { ServiceOrderRejectedError } from '../../domain/errors/ServiceOrderErrors';
import type { IServiceOrderRepository } from '../../domain/repositories/IServiceOrderRepository';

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

		throw new ServiceOrderRejectedError(body?.message ?? null, body?.errors);
	}
};

export class ApiServiceOrderRepository implements IServiceOrderRepository {
	issue(orders: IssueServiceOrdersPayload): Promise<IssuedServiceOrders> {
		return answerOf(axiosInstance.post('/service-orders/issue', orders));
	}

	startOnBatch(batchId: number, service: StartBatchServicePayload): Promise<StartedBatchService> {
		return answerOf(axiosInstance.post(`/batches/${batchId}/start-service`, service));
	}

	async uploadSheet(orderId: number, pdf: Blob, fileName: string): Promise<string> {
		const form = new FormData();
		form.append('pdf', pdf, fileName);

		const request = axiosInstance.post<{ url: string }>(`/service-orders/${orderId}/upload-pdf`, form, {
			headers: { 'Content-Type': 'multipart/form-data' }
		});

		return (await answerOf(request)).url;
	}

	async register(orders: RegisterServiceOrdersPayload): Promise<SavedServiceOrder[]> {
		const request = axiosInstance.post<{ orders: SavedServiceOrder[] }>('/service-orders/register', orders);

		return (await answerOf(request)).orders;
	}

	async startPlanned(orderId: number, start: StartPlannedPayload): Promise<string[]> {
		const request = axiosInstance.post<{ warnings: string[] }>(`/service-orders/${orderId}/start`, start);

		return (await answerOf(request)).warnings;
	}

	async updatePlanned(orderId: number, plan: UpdatePlannedPayload): Promise<string[]> {
		const request = axiosInstance.patch<{ warnings: string[] }>(`/service-orders/${orderId}/planned`, plan);

		return (await answerOf(request)).warnings;
	}

	async replaceBull(orderId: number, replacement: ReplaceBullPayload): Promise<void> {
		await answerOf(axiosInstance.post(`/service-orders/${orderId}/replace-bull`, replacement));
	}

	async retireBull(orderId: number, retirement: RetireBullPayload): Promise<string | null> {
		const request = axiosInstance.post<{ warning: string | null }>(
			`/service-orders/${orderId}/retire-bull`,
			retirement
		);

		return (await answerOf(request)).warning;
	}

	reviewAddedBulls(orderId: number, entry: AddBullsPayload): Promise<AddBullsReview> {
		return answerOf(axiosInstance.post(`/service-orders/${orderId}/bulls`, { ...entry, dry_run: true }));
	}

	async addBulls(orderId: number, entry: AddBullsPayload): Promise<void> {
		await answerOf(axiosInstance.post(`/service-orders/${orderId}/bulls`, entry));
	}
}
