import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import type { PaddockWaterTableDraft } from '@/core/paddocks/domain/entities/PaddockWaterTable';
import { ApiPaddockWaterTableRepository } from '@/core/paddocks/infrastructure/repositories/ApiPaddockWaterTableRepository';
import { paddockKeys } from './paddockKeys';

const repository = new ApiPaddockWaterTableRepository();

/** Every reading of the water table of a paddock, newest first. */
export const usePaddockWaterTable = (paddockId: number) => {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: paddockKeys.waterTable(activeCompanyId, paddockId),
		queryFn: () => repository.history(paddockId),
		enabled: !!activeCompanyId
	});
};

function useWaterTableMutation<V, R>(run: (v: V) => Promise<R>) {
	const queryClient = useQueryClient();
	const { activeCompanyId } = useCompany();

	return useMutation({
		mutationFn: run,
		// The occupancy carries the last reading of each paddock.
		onSuccess: () => queryClient.invalidateQueries({ queryKey: paddockKeys.all(activeCompanyId) })
	});
}

export const useSavePaddockWaterTable = (paddockId: number) =>
	useWaterTableMutation(({ id, draft }: { id: number | null; draft: PaddockWaterTableDraft }) =>
		repository.save(paddockId, id, draft)
	);

export const useRemovePaddockWaterTable = (paddockId: number) =>
	useWaterTableMutation((id: number) => repository.remove(paddockId, id));
