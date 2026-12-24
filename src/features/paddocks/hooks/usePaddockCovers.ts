import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import type { CoverForageDraft, PaddockCoverDraft } from '@/core/paddocks/domain/entities/PaddockCover';
import { ApiPaddockCoverRepository } from '@/core/paddocks/infrastructure/repositories/ApiPaddockCoverRepository';
import { paddockKeys } from './paddockKeys';

const repository = new ApiPaddockCoverRepository();

/** What a paddock was used for over time, newest first. */
export const usePaddockCovers = (paddockId: number) => {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: paddockKeys.covers(activeCompanyId, paddockId),
		queryFn: () => repository.history(paddockId),
		enabled: !!activeCompanyId
	});
};

function useCoverMutation<V, R>(run: (v: V) => Promise<R>) {
	const queryClient = useQueryClient();
	const { activeCompanyId } = useCompany();

	return useMutation({
		mutationFn: run,
		// The occupancy carries the current use of each paddock.
		onSuccess: () => queryClient.invalidateQueries({ queryKey: paddockKeys.all(activeCompanyId) })
	});
}

export const useRegisterPaddockCover = (paddockId: number) =>
	useCoverMutation((draft: PaddockCoverDraft) => repository.register(paddockId, draft));

export const useCorrectCoverForages = (paddockId: number, coverId: number) =>
	useCoverMutation((forages: CoverForageDraft[]) => repository.correctForages(paddockId, coverId, forages));

export const useRemovePaddockCover = (paddockId: number) =>
	useCoverMutation((coverId: number) => repository.remove(paddockId, coverId));
