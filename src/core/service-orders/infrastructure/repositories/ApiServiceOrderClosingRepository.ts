import axiosInstance from '@/utils/axios';
import type {
	CloseServiceOrderDiagnosisPayload,
	CloseServiceOrderDiagnosisResult,
	ClosingQuestions
} from '../../domain/entities/Closing';
import type { ScreenDiagnosisPayload } from '../../domain/entities/Diagnosis';
import { ClosingRejectedError, PendingDiagnosesError } from '../../domain/errors/ClosingErrors';
import type { IServiceOrderClosingRepository } from '../../domain/repositories/IServiceOrderClosingRepository';

interface ApiErrorBody {
	message?: string;
	code?: string;
	pending_female_ids?: number[];
	errors?: Record<string, string[]>;
}

export class ApiServiceOrderClosingRepository implements IServiceOrderClosingRepository {
	async questionsOf(
		orderId: number,
		closingDate: string,
		diagnoses: ScreenDiagnosisPayload[]
	): Promise<ClosingQuestions> {
		const response = await axiosInstance.post(`/service-orders/${orderId}/closing-preview`, {
			closing_date: closingDate,
			diagnoses
		});

		return response.data.data;
	}

	async close(
		orderId: number,
		closing: CloseServiceOrderDiagnosisPayload
	): Promise<CloseServiceOrderDiagnosisResult> {
		try {
			const response = await axiosInstance.post(`/service-orders/${orderId}/close-diagnosis`, closing);

			return response.data;
		} catch (error) {
			throw refusalOf(error);
		}
	}
}

function refusalOf(error: unknown): PendingDiagnosesError | ClosingRejectedError {
	const body = (error as { response?: { data?: ApiErrorBody } } | null)?.response?.data ?? {};
	const message = body.message || null;

	return body.code === 'PENDING_DIAGNOSES'
		? new PendingDiagnosesError(body.pending_female_ids ?? [], message)
		: new ClosingRejectedError(message, Boolean(body.code), body.errors);
}
