import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import type { OrderWhatsAppSharePayload } from '@/components/orders/ShareOrderWhatsAppDialog';

export const WEANING_ORDER_WHATSAPP_SHARE_KEY = 'weaning-order-whatsapp-share';

/**
 * Fetches the prefilled WhatsApp recipient and message for a firm weaning order.
 * Only runs while the share dialog is open and a staff member is selected.
 */
export function useWeaningOrderWhatsAppShare(orderId: number | null, employeeId: number | null, enabled: boolean) {
	return useQuery({
		queryKey: [WEANING_ORDER_WHATSAPP_SHARE_KEY, orderId, employeeId],
		queryFn: async (): Promise<OrderWhatsAppSharePayload> =>
			(
				await axiosInstance.get<OrderWhatsAppSharePayload>(`/weaning-orders/${orderId}/whatsapp-share`, {
					params: employeeId != null ? { employee_id: employeeId } : undefined
				})
			).data,
		enabled: Boolean(enabled && orderId != null && employeeId != null),
		retry: false
	});
}
