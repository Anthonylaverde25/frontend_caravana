import { useQuery } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import {
	ApiGeneticsRepository,
	type InbreedingListParams,
	ListInbreedingUseCase,
} from '@/core/genetics';
import { geneticsKeys } from './geneticsKeys';

const repository = new ApiGeneticsRepository();
const useCase = new ListInbreedingUseCase(repository);

export function useInbreedingList(params: InbreedingListParams = {}, enabled = true) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: geneticsKeys.inbreedingList(activeCompanyId, params),
		queryFn: () => useCase.execute(params),
		enabled: Boolean(activeCompanyId) && enabled,
		staleTime: 1000 * 60 * 2,
	});
}
