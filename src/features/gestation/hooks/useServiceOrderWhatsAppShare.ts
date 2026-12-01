import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';

export interface ServiceOrderWhatsAppShare {
	order_id: number;
	order_code: string;
	employee: {
		id: number;
		name: string;
		phone: string;
	};
	whatsapp_phone: string;
	message: string;
	whatsapp_url: string;
}

/**
 * Builds the WhatsApp message and target phone for one service order and one company staff member.
 */
export function useServiceOrderWhatsAppShare(orderId: number | null | undefined, employeeId: number | null) {
	const { activeCompanyId } = useCompany();

	return useQuery<ServiceOrderWhatsAppShare>({
		queryKey: ['service-orders', 'whatsapp-share', activeCompanyId, orderId, employeeId],
		queryFn: async () => {
			const response = await axiosInstance.get<ServiceOrderWhatsAppShare>(
				`/service-orders/${orderId}/whatsapp-share`,
				{ params: { employee_id: employeeId } }
			);
			return response.data;
		},
		enabled: Boolean(activeCompanyId && orderId && employeeId),
		retry: false,
	});
}
