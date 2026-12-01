import { useQuery } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import { ApiGeneticsRepository, GetDescendantsUseCase } from '@/core/genetics';
import { geneticsKeys } from './geneticsKeys';

const repository = new ApiGeneticsRepository();
const useCase = new GetDescendantsUseCase(repository);

export function useDescendants(caravanId: number | null | undefined, generations = 2, enabled = true) {
	const { activeCompanyId } = useCompany();
	const validId = typeof caravanId === 'number' && caravanId > 0 ? caravanId : null;
	const clampedGenerations = Math.min(6, Math.max(1, generations));

	return useQuery({
		queryKey: geneticsKeys.descendants(activeCompanyId, validId, clampedGenerations),
		queryFn: () => useCase.execute(validId as number, clampedGenerations),
		enabled: Boolean(activeCompanyId) && validId !== null && enabled,
		staleTime: 1000 * 60 * 2,
	});
}
