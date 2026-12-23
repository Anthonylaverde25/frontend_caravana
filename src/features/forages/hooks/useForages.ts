import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import { SaveForageUseCase, SetForageActiveUseCase } from '@/core/forages/application/use-cases/ForageUseCases';
import { ForageDraft } from '@/core/forages/domain/entities/Forage';
import { ApiForageRepository } from '@/core/forages/infrastructure/repositories/ApiForageRepository';
import { paddockKeys } from '@/features/paddocks/hooks/paddockKeys';

const repository = new ApiForageRepository();
const forageKey = (companyId: number | null) => ['forages', companyId] as const;

/** The company's whole forage list, switched-off ones included. */
export const useForages = (enabled = true) => {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: forageKey(activeCompanyId),
		queryFn: () => repository.list(),
		enabled: !!activeCompanyId && enabled
	});
};

function useForageMutation<V, R>(run: (v: V) => Promise<R>) {
	const queryClient = useQueryClient();
	const { activeCompanyId } = useCompany();

	return useMutation({
		mutationFn: run,
		// The paddocks show the names and life cycles of their forages.
		onSuccess: () =>
			Promise.all([
				queryClient.invalidateQueries({ queryKey: forageKey(activeCompanyId) }),
				queryClient.invalidateQueries({ queryKey: paddockKeys.all(activeCompanyId) })
			])
	});
}

export const useSaveForage = () =>
	useForageMutation((v: { id: number | null; draft: ForageDraft }) =>
		new SaveForageUseCase(repository).execute(v.id, v.draft)
	);

export const useSetForageActive = () =>
	useForageMutation((v: { id: number; active: boolean }) =>
		new SetForageActiveUseCase(repository).execute(v.id, v.active)
	);
