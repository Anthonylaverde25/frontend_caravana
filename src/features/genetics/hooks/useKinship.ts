import { useQuery } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import { ApiGeneticsRepository, GetKinshipUseCase } from '@/core/genetics';
import { geneticsKeys } from './geneticsKeys';

const repository = new ApiGeneticsRepository();
const useCase = new GetKinshipUseCase(repository);

export function useKinship(
	aId: number | null | undefined,
	bId: number | null | undefined,
	enabled = true
) {
	const { activeCompanyId } = useCompany();
	const validA = typeof aId === 'number' && aId > 0 ? aId : null;
	const validB = typeof bId === 'number' && bId > 0 ? bId : null;

	return useQuery({
		queryKey: geneticsKeys.kinship(activeCompanyId, validA, validB),
		queryFn: () => useCase.execute(validA as number, validB as number),
		enabled: Boolean(activeCompanyId) && validA !== null && validB !== null && enabled,
		staleTime: 1000 * 60 * 2,
	});
}
