import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { MaleAtRisk } from './types';

export const MALES_AT_RISK_KEY = 'males-at-risk';

/** The males not castrated living with females, of one batch or of one paddock. */
export function useMalesAtRisk(scope: { batchId?: number; paddockId?: number }) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [MALES_AT_RISK_KEY, activeCompanyId, scope.batchId ?? null, scope.paddockId ?? null],
		queryFn: async (): Promise<MaleAtRisk[]> =>
			(
				await axiosInstance.get<{ data: MaleAtRisk[] }>('/batches/males-at-risk', {
					params: { batch_id: scope.batchId, paddock_id: scope.paddockId }
				})
			).data.data ?? [],
		enabled: Boolean(activeCompanyId),
		// It also changes with births, deaths, tactos and the passing of days: read again on every visit.
		refetchOnMount: 'always'
	});
}
