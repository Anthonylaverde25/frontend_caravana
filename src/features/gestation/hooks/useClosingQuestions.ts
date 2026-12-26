import { useQuery } from '@tanstack/react-query';
import type { ClosingQuestions } from '@/core/service-orders/domain/entities/Closing';
import type { ScreenDiagnosisPayload } from '@/core/service-orders/domain/entities/Diagnosis';
import { closingRepository } from '../closingRepository';

const NONE: ClosingQuestions = { conception_questions: [], breeding_questions: [] };

/**
 * What the closing of the order has to ask about its pregnant females, with the verdicts already
 * recorded and the ones that will be sent with the closing: when they got pregnant and how the
 * ones in Recría become Cría. The answers are the user's: the API does not close without them.
 */
export function useClosingQuestions(orderId: number, closingDate: string, diagnoses: ScreenDiagnosisPayload[]) {
	const query = useQuery<ClosingQuestions>({
		queryKey: ['service-orders', orderId, 'closing-questions', closingDate, diagnoses],
		queryFn: () => closingRepository.questionsOf(orderId, closingDate, diagnoses),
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
