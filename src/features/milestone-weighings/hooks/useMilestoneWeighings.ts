import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { MilestoneWeighingWindow, PendingMilestoneFilter, PendingMilestoneWeighings } from '../types';

export const MILESTONE_WEIGHINGS_KEY = 'milestone-weighings';

/** Calves born or weaned without weight that are still in time; of one milestone or one order, or all. */
export function usePendingMilestoneWeighings(filter: PendingMilestoneFilter = {}) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [MILESTONE_WEIGHINGS_KEY, activeCompanyId, 'pending', filter],
		queryFn: async (): Promise<PendingMilestoneWeighings> =>
			(
				await axiosInstance.get<PendingMilestoneWeighings>('/milestone-weighings/pending', {
					params: {
						milestone: filter.milestone,
						weaning_order_id: filter.weaningOrderId,
						birth_order_id: filter.birthOrderId
					}
				})
			).data,
		enabled: Boolean(activeCompanyId)
	});
}

interface MilestoneWeightsBody {
	weighing_date: string;
	weights: { caravan_id: number; weight: number }[];
}

/** "Cargar pesos": birth or weaning weights taken later, within the scale. */
export function useRecordMilestoneWeights() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (body: MilestoneWeightsBody): Promise<{ recorded: number }> =>
			(await axiosInstance.post<{ recorded: number }>('/milestone-weighings/weights', body)).data,
		onSuccess: (result) => {
			[
				MILESTONE_WEIGHINGS_KEY,
				'weaning-orders',
				'birth-orders',
				'caravans',
				'batches',
				'batch',
				'batch-weight-history'
			].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
			toast.success(`${result.recorded} ${result.recorded === 1 ? 'peso cargado' : 'pesos cargados'}`);
		}
	});
}

/** The company's scales (Configuración → Hacienda), with the defaults. */
export function useMilestoneWeighingWindows() {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: [MILESTONE_WEIGHINGS_KEY, activeCompanyId, 'windows'],
		queryFn: async (): Promise<MilestoneWeighingWindow[]> =>
			(await axiosInstance.get<{ windows: MilestoneWeighingWindow[] }>('/settings/milestone-weighing-windows'))
				.data.windows,
		enabled: Boolean(activeCompanyId)
	});
}

export function useSaveMilestoneWeighingWindows() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (windows: MilestoneWeighingWindow[]): Promise<MilestoneWeighingWindow[]> =>
			(
				await axiosInstance.put<{ windows: MilestoneWeighingWindow[] }>(
					'/settings/milestone-weighing-windows',
					{ windows }
				)
			).data.windows,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [MILESTONE_WEIGHINGS_KEY] });
			toast.success('Plazos de pesada guardados');
		}
	});
}
