import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';

/** What the heifers are for from now on, as the API takes it. */
export type HeiferDestination = 'REPLACEMENT' | 'UNDECIDED';

export interface PassToGrowingPayload {
	caravan_ids: number[];
	date: string;
	target_batch_id: number | null;
	new_batch: { name: string; is_confined: boolean } | null;
	heifer_destination: HeiferDestination;
}

export interface PassToGrowingResult {
	batch_id: number;
	batch_name: string;
	created: boolean;
	moved: number;
	order_code: string;
	message: string;
}

/** «Pasar a Recría»: a registered transfer out of a fattening batch, with its new batch if it has one. */
export function usePassHeifersToGrowing(sourceBatchId: number) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (payload: PassToGrowingPayload) => {
			const response = await axiosInstance.post(`/batches/${sourceBatchId}/pass-to-growing`, payload);
			return response.data as PassToGrowingResult;
		},
		// Awaited: the screen that asked for it marks the batch once it is on the list.
		onSuccess: () =>
			Promise.all(
				[['batches'], ['caravans'], ['paddocks'], ['transfer-orders']].map((queryKey) =>
					queryClient.invalidateQueries({ queryKey })
				)
			)
	});
}
