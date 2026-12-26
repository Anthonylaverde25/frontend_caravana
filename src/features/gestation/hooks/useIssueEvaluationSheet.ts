import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
	type IssueEvaluationSheetInput,
	IssueEvaluationSheetUseCase,
	type SheetDelivery
} from '@/core/veterinary/application/use-cases/IssueEvaluationSheetUseCase';
import type { EvaluationSheetRejectedError } from '@/core/veterinary/domain/errors/EvaluationSheetErrors';
import { ApiEvaluationSheetRepository } from '@/core/veterinary/infrastructure/repositories/ApiEvaluationSheetRepository';

const issueSheet = new IssueEvaluationSheetUseCase(new ApiEvaluationSheetRepository());

const ACT_KEYS = ['pre-service-bulls', 'diagnostic-protocols', 'veterinary-portal-acts', 'veterinary-portal-workspace'];
const LINK_KEYS = ['veterinary-portal-tokens', 'veterinary-portal-directory'];

/** "Emitir acta": the act of a whole chute session, and its delivery to who signs it. */
export function useIssueEvaluationSheet() {
	const queryClient = useQueryClient();
	const refresh = (keys: string[]) => keys.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));

	return useMutation<SheetDelivery, EvaluationSheetRejectedError, IssueEvaluationSheetInput>({
		mutationFn: (input) =>
			issueSheet.execute({
				...input,
				onIssued: (act) => {
					refresh(ACT_KEYS);
					input.onIssued(act);
				}
			}),
		onSuccess: ({ kind }) => {
			if (kind === 'LINK') refresh(LINK_KEYS);
		}
	});
}
