import axiosInstance from '@/utils/axios';
import type { NotDiagnosedPayload, ScreenDiagnosisPayload } from '../../domain/entities/Diagnosis';
import { TactoRejectedError } from '../../domain/errors/TactoErrors';
import type { ITactoRepository } from '../../domain/repositories/ITactoRepository';

interface ApiErrorBody {
	message?: string;
	errors?: Record<string, string[]>;
}

export class ApiTactoRepository implements ITactoRepository {
	async recordDiagnoses(orderId: number, roundDate: string, diagnoses: ScreenDiagnosisPayload[]): Promise<string[]> {
		try {
			const { data } = await axiosInstance.post('/caravans/bulk-gestation-diagnosis', {
				diagnoses: diagnoses.map((diagnosis) => ({
					...diagnosis,
					service_order_id: orderId,
					diagnosis_date: roundDate
				}))
			});

			return conceptionWarningsOf(data);
		} catch (error) {
			throw rejectionOf(
				error,
				diagnoses.map((diagnosis) => diagnosis.caravan_id)
			);
		}
	}

	async markNotDiagnosed(orderId: number, roundDate: string, females: NotDiagnosedPayload[]): Promise<void> {
		try {
			await axiosInstance.post(`/service-orders/${orderId}/not-diagnosed`, { round_date: roundDate, females });
		} catch (error) {
			throw rejectionOf(error, []);
		}
	}
}

/** Warnings carried by the rows of the answer (each row may hold one). */
function conceptionWarningsOf(rows: unknown): string[] {
	if (!Array.isArray(rows)) return [];

	return rows
		.map((row) => (row as { conception_warning?: { message?: string } | null })?.conception_warning?.message)
		.filter((message): message is string => typeof message === 'string' && message !== '');
}

/** A validation error names the position of the diagnosis sent (`diagnoses.3.is_pregnant`). */
function rejectionOf(error: unknown, sentIds: number[]): TactoRejectedError {
	const body = (error as { response?: { data?: ApiErrorBody } } | null)?.response?.data ?? {};
	const byFemale: Record<number, string> = {};

	Object.entries(body.errors ?? {}).forEach(([key, messages]) => {
		const index = /^diagnoses\.(\d+)\./.exec(key)?.[1];
		const femaleId = index === undefined ? undefined : sentIds[Number(index)];

		if (femaleId !== undefined) byFemale[femaleId] = messages[0];
	});

	return new TactoRejectedError(body.message || null, byFemale);
}
