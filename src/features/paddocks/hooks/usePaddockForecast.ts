import { useQuery } from '@tanstack/react-query';
import { useCompany } from '@/contexts/CompanyContext';
import { paddockRepository } from './paddockRepository';

/**
 * Before confirming a movement of animals: which batch it leaves empty and which destination is
 * in no paddock. Read-only; while the selection is empty nothing is asked.
 */
export const usePaddockForecast = (caravanIds: number[], destinationBatchIds: number[], enabled = true) => {
	const { activeCompanyId } = useCompany();
	const caravans = [...new Set(caravanIds)].sort((a, b) => a - b);
	const destinations = [...new Set(destinationBatchIds)].sort((a, b) => a - b);

	return useQuery({
		queryKey: ['paddocks', activeCompanyId, 'forecast', caravans, destinations],
		queryFn: () => paddockRepository.movementForecast(caravans, destinations),
		enabled: !!activeCompanyId && enabled && (caravans.length > 0 || destinations.length > 0),
		staleTime: 0
	});
};
