import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import { Permission } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import type {
	BreedingQuestion,
	BreedingStepPayload,
	BreedingStepResult,
	BreedingStepVoidPreview,
	StandingBreedingStep
} from '@/core/batches/domain/breedingStep';

/** What a step between Recría and Cría changes on screen. */
export const BREEDING_STEP_KEYS = [
	['batches'],
	['batch'],
	['caravans'],
	['paddocks'],
	['activities'],
	['transfer-orders'],
	['service-orders'],
	['breeding-steps']
];

/** What is asked about the pregnant females of the batch; null when it has nobody to pass. */
export function useBreedingQuestion(batchId: number) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: ['breeding-steps', activeCompanyId, 'question', batchId],
		queryFn: async () =>
			(await axiosInstance.get<{ data: BreedingQuestion | null }>(`/batches/${batchId}/breeding-step`)).data.data,
		enabled: activeCompanyId != null,
		staleTime: 0
	});
}

/** «Pasar a Cría» from the batch, with the day it happened. */
export function usePassToBreeding() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ date, step }: { date: string; step: BreedingStepPayload }) =>
			(
				await axiosInstance.post<{ data: BreedingStepResult }>(`/batches/${step.batch_id}/breeding-step`, {
					...step,
					date
				})
			).data.data,
		onSuccess: () => {
			BREEDING_STEP_KEYS.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
		}
	});
}

/** The steps that can be undone, into a batch or from the closing of an order. */
export function useStandingBreedingSteps(of: { batch_id: number } | { service_order_id: number } | null) {
	const { activeCompanyId } = useCompany();
	const canVoid = useCan()(Permission.HERD_TRANSFERS_VOID);

	return useQuery({
		queryKey: ['breeding-steps', activeCompanyId, 'standing', of],
		queryFn: async () =>
			(await axiosInstance.get<{ data: StandingBreedingStep[] }>('/breeding-steps', { params: of })).data.data,
		enabled: activeCompanyId != null && canVoid && of !== null
	});
}

export function useBreedingStepVoidPreview(stepId: number | null) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: ['breeding-steps', activeCompanyId, 'void-preview', stepId],
		queryFn: async () =>
			(await axiosInstance.get<{ data: BreedingStepVoidPreview }>(`/breeding-steps/${stepId}/void-preview`)).data
				.data,
		enabled: activeCompanyId != null && stepId !== null,
		staleTime: 0,
		gcTime: 0
	});
}

/** «Deshacer paso a Cría». */
export function useVoidBreedingStep() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ stepId, reason }: { stepId: number; reason: string }) =>
			(await axiosInstance.post<{ data: { message: string } }>(`/breeding-steps/${stepId}/void`, { reason })).data
				.data,
		onSuccess: () => {
			BREEDING_STEP_KEYS.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
		}
	});
}
