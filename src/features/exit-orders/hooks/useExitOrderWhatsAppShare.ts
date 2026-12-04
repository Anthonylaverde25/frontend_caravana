import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import type { OrderWhatsAppSharePayload } from '@/components/orders/ShareOrderWhatsAppDialog';

export const EXIT_ORDER_WHATSAPP_SHARE_KEY = 'exit-order-whatsapp-share';

/**
 * Fetches the prefilled WhatsApp recipient and message for a firm exit order.
 * Only runs while the share dialog is open and an employee has been chosen.
 */
export function useExitOrderWhatsAppShare(orderId: number | null, employeeId: number | null, enabled: boolean) {
	return useQuery({
		queryKey: [EXIT_ORDER_WHATSAPP_SHARE_KEY, orderId, employeeId],
		queryFn: async (): Promise<OrderWhatsAppSharePayload> =>
			(
				await axiosInstance.get<OrderWhatsAppSharePayload>(`/exit-orders/${orderId}/whatsapp-share`, {
					params: employeeId != null ? { employee_id: employeeId } : undefined
				})
			).data,
		enabled: Boolean(enabled && orderId != null && employeeId != null),
		retry: false
	});
}
