import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import type { BreedingQuestion } from '@/core/batches/domain/breedingStep';
import type { ScreenDiagnosisPayload } from './useServiceOrders';

/** When a female got pregnant, as the user says it at the closing. */
export type ConceptionOrigin = 'BEFORE' | 'IN_SERVICE';

/** Pregnant females whose months point to days with other bulls, before this service. */
export interface ConceptionQuestion {
	/** Earlier order and first day with its bulls. */
	key: string;
	order_id: number;
	order_code: string;
	title: string;
	context: string[];
	options: { value: ConceptionOrigin; label: string }[];
	females: { caravan_id: number; identification: string; months: number }[];
}

interface ClosingQuestions {
	conception_questions: ConceptionQuestion[];
	breeding_questions: BreedingQuestion[];
}

const NONE: ClosingQuestions = { conception_questions: [], breeding_questions: [] };

/**
 * What the closing of the order has to ask about its pregnant females, with the verdicts already
 * recorded and the ones that will be sent with the closing: when they got pregnant and how the
 * ones in Recría become Cría. The answers are the user's: the API does not close without them.
 */
export function useClosingQuestions(orderId: number, closingDate: string, diagnoses: ScreenDiagnosisPayload[]) {
	const query = useQuery<ClosingQuestions>({
		queryKey: ['service-orders', orderId, 'closing-questions', closingDate, diagnoses],
		queryFn: async () => {
			const response = await axiosInstance.post(`/service-orders/${orderId}/closing-preview`, {
				closing_date: closingDate,
				diagnoses
			});
			return response.data.data;
		},
		staleTime: 0
	});
	const data = query.data ?? NONE;

	return {
		conception: data.conception_questions,
		breeding: data.breeding_questions,
		isLoading: query.isLoading,
		refetch: query.refetch
	};
}
