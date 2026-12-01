import { useQuery } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import { ApiGeneticsRepository, GetPedigreeUseCase } from '@/core/genetics';
import { geneticsKeys } from './geneticsKeys';

const repository = new ApiGeneticsRepository();
const useCase = new GetPedigreeUseCase(repository);

export function usePedigree(caravanId: number | null | undefined, generations = 3, enabled = true) {
	const { activeCompanyId } = useCompany();
	const validId = typeof caravanId === 'number' && caravanId > 0 ? caravanId : null;
	const clampedGenerations = Math.min(6, Math.max(1, generations));

	return useQuery({
		queryKey: geneticsKeys.pedigree(activeCompanyId, validId, clampedGenerations),
		queryFn: () => useCase.execute(validId as number, clampedGenerations),
		enabled: Boolean(activeCompanyId) && validId !== null && enabled,
		staleTime: 1000 * 60 * 2,
	});
}
