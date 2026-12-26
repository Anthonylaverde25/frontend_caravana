import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CloseServiceOrderUseCase } from '@/core/service-orders/application/use-cases/CloseServiceOrderUseCase';
import type { ServiceClosing } from '@/core/service-orders/domain/rules/closing';
import { closingRepository } from '../closingRepository';
import { invalidateServiceOrderQueries } from './useServiceOrders';

const closeServiceOrder = new CloseServiceOrderUseCase(closingRepository);

/** "Cerrar orden". */
export function useCloseServiceOrder() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ orderId, closing }: { orderId: number; closing: ServiceClosing }) =>
			closeServiceOrder.execute(orderId, closing),
		onSuccess: () => invalidateServiceOrderQueries(queryClient)
	});
}
