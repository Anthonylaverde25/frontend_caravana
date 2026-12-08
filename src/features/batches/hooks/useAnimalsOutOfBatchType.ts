import { useQuery } from '@tanstack/react-query';
import { ApiBatchRepository } from '@/core/batches/infrastructure/repositories/ApiBatchRepository';
import { useCompany } from '@/contexts/CompanyContext';

const batchRepository = new ApiBatchRepository();

/** The animals out of their batch type (one batch, or every batch without an id): a pending to move. */
export function useAnimalsOutOfBatchType(batchId?: number, enabled = true) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: ['batches-out-of-type', activeCompanyId, batchId ?? 'all'],
		queryFn: () => batchRepository.findAnimalsOutOfType(batchId),
		enabled: enabled && activeCompanyId != null
	});
}
