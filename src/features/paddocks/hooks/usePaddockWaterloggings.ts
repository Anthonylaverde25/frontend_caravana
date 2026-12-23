import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import type { PaddockWaterloggingDraft } from '@/core/paddocks/domain/entities/PaddockWaterlogging';
import { ApiPaddockWaterloggingRepository } from '@/core/paddocks/infrastructure/repositories/ApiPaddockWaterloggingRepository';
import { paddockKeys } from './paddockKeys';

const repository = new ApiPaddockWaterloggingRepository();

/** Every time a paddock was under water, newest first. */
export const usePaddockWaterloggings = (paddockId: number) => {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: paddockKeys.waterloggings(activeCompanyId, paddockId),
		queryFn: () => repository.history(paddockId),
		enabled: !!activeCompanyId
	});
};

function useWaterloggingMutation<V, R>(run: (v: V) => Promise<R>) {
	const queryClient = useQueryClient();
	const { activeCompanyId } = useCompany();

	return useMutation({
		mutationFn: run,
		// The occupancy carries the water each paddock has today.
		onSuccess: () => queryClient.invalidateQueries({ queryKey: paddockKeys.all(activeCompanyId) })
	});
}

export const useSavePaddockWaterlogging = (paddockId: number) =>
	useWaterloggingMutation(({ id, draft }: { id: number | null; draft: PaddockWaterloggingDraft }) =>
		repository.save(paddockId, id, draft)
	);

export const useRemovePaddockWaterlogging = (paddockId: number) =>
	useWaterloggingMutation((id: number) => repository.remove(paddockId, id));
