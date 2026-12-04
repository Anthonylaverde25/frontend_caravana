import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import type { OrderWhatsAppSharePayload } from '@/components/orders/ShareOrderWhatsAppDialog';

export const ENTRY_ORDER_WHATSAPP_SHARE_KEY = 'entry-order-whatsapp-share';

/**
 * Fetches the prefilled WhatsApp recipient and message for a firm entry order.
 * Only runs when the share dialog is open and an employee has been selected.
 */
export function useEntryOrderWhatsAppShare(orderId: number | null, employeeId: number | null, enabled: boolean) {
	return useQuery({
		queryKey: [ENTRY_ORDER_WHATSAPP_SHARE_KEY, orderId, employeeId],
		queryFn: async (): Promise<OrderWhatsAppSharePayload> =>
			(
				await axiosInstance.get<OrderWhatsAppSharePayload>(`/entry-orders/${orderId}/whatsapp-share`, {
					params: employeeId != null ? { employee_id: employeeId } : undefined
				})
			).data,
		enabled: Boolean(enabled && orderId != null && employeeId != null),
		retry: false
	});
}
