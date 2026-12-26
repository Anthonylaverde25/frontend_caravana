import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { PassToGrowingPayload, PassToGrowingResult } from '@/core/batches/domain/entities/PassToGrowing';
import type { PassToGrowingRejectedError } from '@/core/batches/domain/errors/PassToGrowingErrors';
import { passToGrowingRepository } from '../passToGrowingRepository';

/** «Pasar a Recría»: a registered transfer out of a fattening batch, with its new batch if it has one. */
export function usePassHeifersToGrowing(sourceBatchId: number) {
	const queryClient = useQueryClient();

	return useMutation<PassToGrowingResult, PassToGrowingRejectedError, PassToGrowingPayload>({
		mutationFn: (heifers) => passToGrowingRepository.pass(sourceBatchId, heifers),
		// Awaited: the screen that asked for it marks the batch once it is on the list.
		onSuccess: () =>
			Promise.all(
				[['batches'], ['caravans'], ['paddocks'], ['transfer-orders']].map((queryKey) =>
					queryClient.invalidateQueries({ queryKey })
				)
			)
	});
}
