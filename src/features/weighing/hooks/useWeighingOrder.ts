import { useQuery } from '@tanstack/react-query';
import type { WeighingOrder } from '@/core/weighing/domain/entities/Weighing';
import { ApiWeighingOrderRepository } from '@/core/weighing/infrastructure/repositories/ApiWeighingOrderRepository';

export const WEIGHING_ORDERS_KEY = 'weighing-orders';

const repository = new ApiWeighingOrderRepository();

/** Loads a single weighing order with its responsibility metadata and history timeline. */
export function useWeighingOrder(orderId: number | null) {
	return useQuery({
		queryKey: [WEIGHING_ORDERS_KEY, orderId],
		queryFn: (): Promise<WeighingOrder> => repository.getById(orderId as number),
		enabled: orderId != null
	});
}
