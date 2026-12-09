import { useQuery } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import { paddockKeys } from './paddockKeys';
import { paddockRepository } from './paddockRepository';

/** Every active paddock today, and the batches in no paddock. */
export const usePaddockOccupancy = (enabled = true) => {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: paddockKeys.occupancy(activeCompanyId),
		queryFn: () => paddockRepository.occupancy(),
		enabled: !!activeCompanyId && enabled
	});
};

export const useBatchPaddockHistory = (batchId: number | null) => {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: paddockKeys.batchHistory(activeCompanyId, batchId ?? 0),
		queryFn: () => paddockRepository.batchHistory(batchId as number),
		enabled: !!activeCompanyId && batchId !== null
	});
};
