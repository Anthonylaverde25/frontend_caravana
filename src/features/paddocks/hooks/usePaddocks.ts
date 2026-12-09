import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import { SavePaddockUseCase, SetPaddockActiveUseCase } from '@/core/paddocks/application/use-cases/PaddockUseCases';
import { PaddockDraft } from '@/core/paddocks/domain/entities/Paddock';
import { paddockKeys } from './paddockKeys';
import { paddockRepository } from './paddockRepository';

/** The company's paddocks; `onlyActive` for selectors. */
export const usePaddocks = (onlyActive = false) => {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: paddockKeys.list(activeCompanyId, onlyActive),
		queryFn: () => paddockRepository.list(onlyActive),
		enabled: !!activeCompanyId
	});
};

function usePaddockCatalogMutation<V, R>(run: (v: V) => Promise<R>) {
	const queryClient = useQueryClient();
	const { activeCompanyId } = useCompany();

	return useMutation({
		mutationFn: run,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: paddockKeys.all(activeCompanyId) })
	});
}

export const useSavePaddock = () =>
	usePaddockCatalogMutation((v: { id: number | null; draft: PaddockDraft }) => new SavePaddockUseCase(paddockRepository).execute(v.id, v.draft));

export const useSetPaddockActive = () =>
	usePaddockCatalogMutation((v: { id: number; active: boolean }) => new SetPaddockActiveUseCase(paddockRepository).execute(v.id, v.active));
