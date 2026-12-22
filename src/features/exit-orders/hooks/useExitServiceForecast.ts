import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { BullInService, ExitServiceNotice } from '../types';
import { EXIT_ORDERS_KEY } from './useExitOrders';

/** The bulls working or planned in a service: a batch comes into a load without the ones away serving. */
export function useBullsInService() {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [EXIT_ORDERS_KEY, activeCompanyId, 'bulls-in-service'],
		queryFn: async (): Promise<BullInService[]> =>
			(await axiosInstance.get<BullInService[]>('/exit-orders/bulls-in-service')).data,
		enabled: Boolean(activeCompanyId)
	});
}

/** What selling these animals on that day does to the services they are in. */
export function useExitServiceForecast(caravanIds: number[], date: string) {
	const { activeCompanyId } = useCompany();
	const ids = [...caravanIds].sort((a, b) => a - b).join(',');

	return useQuery({
		queryKey: [EXIT_ORDERS_KEY, activeCompanyId, 'service-forecast', ids, date],
		queryFn: async (): Promise<ExitServiceNotice[]> =>
			(
				await axiosInstance.get<{ notices: ExitServiceNotice[] }>('/exit-orders/service-forecast', {
					params: { caravan_ids: ids, date }
				})
			).data.notices,
		enabled: Boolean(activeCompanyId) && ids !== '',
		placeholderData: (previous) => previous
	});
}
