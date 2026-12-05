import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { WeighingOrder } from '@/core/weighing/domain/entities/Weighing';
import { ApiWeighingOrderRepository } from '@/core/weighing/infrastructure/repositories/ApiWeighingOrderRepository';
import { WEIGHING_ORDERS_KEY } from './useWeighingOrder';

const repository = new ApiWeighingOrderRepository();

function apiErrorMessage(error: unknown, fallback: string): string {
	const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
	return message ?? fallback;
}

const useInvalidateWeighingOrders = () => {
	const queryClient = useQueryClient();

	return () => {
		[WEIGHING_ORDERS_KEY, 'batch-weighing-orders'].forEach((key) =>
			queryClient.invalidateQueries({ queryKey: [key] })
		);
	};
};

/** Assigns, reassigns, or clears the responsible staff member for an active weighing order. */
export function useAssignWeighingOrder() {
	const invalidate = useInvalidateWeighingOrders();

	return useMutation({
		mutationFn: ({ id, employee_id }: { id: number; employee_id: number | null }): Promise<WeighingOrder> =>
			repository.assign(id, employee_id),
		onSuccess: (order) => {
			invalidate();
			toast.success(
				order.assignee?.name
					? `Responsable actualizado: ${order.assignee.name}`
					: `Orden ${order.code} marcada como sin asignar`
			);
		},
		onError: (error) => toast.error(apiErrorMessage(error, 'No se pudo actualizar el responsable'))
	});
}

/** Records that a firm weighing order was communicated via WhatsApp to a staff member. */
export function useRecordWeighingOrderWhatsAppNotification() {
	const invalidate = useInvalidateWeighingOrders();

	return useMutation({
		mutationFn: ({ id, employee_id }: { id: number; employee_id: number }): Promise<WeighingOrder> =>
			repository.recordWhatsAppNotification(id, employee_id),
		onSuccess: () => invalidate(),
		onError: (error) => toast.error(apiErrorMessage(error, 'No se pudo registrar el envío por WhatsApp'))
	});
}
