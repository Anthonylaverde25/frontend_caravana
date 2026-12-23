import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import type { PaddockWaterTableSalinityDraft } from '@/core/paddocks/domain/entities/PaddockWaterTableSalinity';
import { ApiPaddockWaterTableSalinityRepository } from '@/core/paddocks/infrastructure/repositories/ApiPaddockWaterTableSalinityRepository';
import { paddockKeys } from './paddockKeys';

const repository = new ApiPaddockWaterTableSalinityRepository();

/** Every salinity sample of the water table of a paddock, newest first, with the ranges to read them by. */
export const usePaddockWaterTableSalinity = (paddockId: number) => {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: paddockKeys.waterTableSalinity(activeCompanyId, paddockId),
		queryFn: () => repository.history(paddockId),
		enabled: !!activeCompanyId
	});
};

function useSalinityMutation<V, R>(run: (v: V) => Promise<R>) {
	const queryClient = useQueryClient();
	const { activeCompanyId } = useCompany();

	return useMutation({
		mutationFn: run,
		// The occupancy carries the last sample of each paddock.
		onSuccess: () => queryClient.invalidateQueries({ queryKey: paddockKeys.all(activeCompanyId) })
	});
}

export const useSavePaddockWaterTableSalinity = (paddockId: number) =>
	useSalinityMutation(({ id, draft }: { id: number | null; draft: PaddockWaterTableSalinityDraft }) =>
		repository.save(paddockId, id, draft)
	);

export const useRemovePaddockWaterTableSalinity = (paddockId: number) =>
	useSalinityMutation((id: number) => repository.remove(paddockId, id));
