import axiosInstance from '@/utils/axios';
import type { PassToGrowingPayload, PassToGrowingResult } from '../../domain/entities/PassToGrowing';
import { PassToGrowingRejectedError } from '../../domain/errors/PassToGrowingErrors';
import type { IPassToGrowingRepository } from '../../domain/repositories/IPassToGrowingRepository';

interface ApiErrorBody {
	message?: string;
	errors?: Record<string, string[]>;
}

export class ApiPassToGrowingRepository implements IPassToGrowingRepository {
	async pass(sourceBatchId: number, heifers: PassToGrowingPayload): Promise<PassToGrowingResult> {
		try {
			const response = await axiosInstance.post(`/batches/${sourceBatchId}/pass-to-growing`, heifers);

			return response.data;
		} catch (error) {
			const body = (error as { response?: { data?: ApiErrorBody } } | null)?.response?.data;

			throw new PassToGrowingRejectedError(
				body?.message ?? null,
				Object.fromEntries(Object.entries(body?.errors ?? {}).map(([field, [first]]) => [field, first]))
			);
		}
	}
}
