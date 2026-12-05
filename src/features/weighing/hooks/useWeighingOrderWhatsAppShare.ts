import { useQuery } from '@tanstack/react-query';
import type { OrderWhatsAppSharePayload } from '@/components/orders/ShareOrderWhatsAppDialog';
import { ApiWeighingOrderRepository } from '@/core/weighing/infrastructure/repositories/ApiWeighingOrderRepository';

export const WEIGHING_ORDER_WHATSAPP_SHARE_KEY = 'weighing-order-whatsapp-share';

const repository = new ApiWeighingOrderRepository();

/**
 * Fetches the prefilled WhatsApp recipient and message for a firm, still-open weighing order.
 * Only runs while the share dialog is open and a staff member is selected.
 */
export function useWeighingOrderWhatsAppShare(orderId: number | null, employeeId: number | null, enabled: boolean) {
	return useQuery({
		queryKey: [WEIGHING_ORDER_WHATSAPP_SHARE_KEY, orderId, employeeId],
		queryFn: (): Promise<OrderWhatsAppSharePayload> => repository.getWhatsAppShare(orderId as number, employeeId),
		enabled: Boolean(enabled && orderId != null && employeeId != null),
		retry: false
	});
}
