import { useQuery } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import { ApiWeighingOrderRepository } from '@/core/weighing/infrastructure/repositories/ApiWeighingOrderRepository';

const repository = new ApiWeighingOrderRepository();

/** Each category of each batch grazing the paddock today: the rows of a paddock weighing. */
export function usePaddockWeighingComposition(paddockId: number | null | undefined) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: ['paddock-weighing-composition', activeCompanyId, paddockId],
		queryFn: () => repository.paddockComposition(paddockId ?? 0),
		enabled: !!activeCompanyId && !!paddockId
	});
}
