import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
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

/**
 * What the closing of the order has to ask about its pregnant females, with the verdicts already
 * recorded and the ones that will be sent with the closing. The answer is the user's: the API
 * suggests nothing and does not close without it.
 */
export function useConceptionQuestions(orderId: number, closingDate: string, diagnoses: ScreenDiagnosisPayload[]) {
	const query = useQuery<ConceptionQuestion[]>({
		queryKey: ['service-orders', orderId, 'conception-questions', closingDate, diagnoses],
		queryFn: async () => {
			const response = await axiosInstance.post(`/service-orders/${orderId}/closing-preview`, {
				closing_date: closingDate,
				diagnoses
			});
			return response.data.data.conception_questions;
		},
		staleTime: 0
	});

	return { questions: query.data ?? [], isLoading: query.isLoading, isError: query.isError };
}
