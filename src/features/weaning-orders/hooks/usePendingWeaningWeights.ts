import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { PendingWeaningWeights } from '../types';
import { WEANING_ORDERS_KEY } from './useWeaningOrders';

/** Calves weaned without being weighed that can still give their weaning weight; of one order, or all. */
export function usePendingWeaningWeights(orderId: number | null = null) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [WEANING_ORDERS_KEY, activeCompanyId, 'pending-weights', orderId],
		queryFn: async (): Promise<PendingWeaningWeights> =>
			(
				await axiosInstance.get<PendingWeaningWeights>('/weaning-orders/pending-weights', {
					params: orderId ? { weaning_order_id: orderId } : undefined
				})
			).data,
		enabled: Boolean(activeCompanyId)
	});
}

interface LateWeightsBody {
	weighing_date: string;
	weights: { caravan_id: number; weight: number }[];
}

/** "Cargar pesos de destete": the weights of those calves, taken after the weaning. */
export function useRecordLateWeaningWeights() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (body: LateWeightsBody): Promise<{ recorded: number }> =>
			(await axiosInstance.post<{ recorded: number }>('/weaning-orders/pending-weights', body)).data,
		onSuccess: (result) => {
			[WEANING_ORDERS_KEY, 'caravans', 'batches', 'batch', 'batch-weight-history'].forEach((key) =>
				queryClient.invalidateQueries({ queryKey: [key] })
			);
			toast.success(
				`${result.recorded} ${result.recorded === 1 ? 'peso de destete cargado' : 'pesos de destete cargados'}`
			);
		}
	});
}
