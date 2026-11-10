import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';

/** The batch an active bull came from, as his movements record it. */
export interface BullOrigin {
	caravan_id: number;
	/** Null when no movement says where he came from: the destination is then chosen by hand. */
	batch_id: number | null;
	batch_name: string | null;
	moved_on: string | null;
}

/** Where each active bull of an order came from, by caravan id, to send him back when he leaves. */
export function useServiceOrderBullOrigins(orderId: number | null | undefined, enabled = true) {
	return useQuery({
		queryKey: ['service-orders', orderId, 'bull-origins'],
		enabled: enabled && Boolean(orderId),
		queryFn: async () => {
			const response = await axiosInstance.get(`/service-orders/${orderId}/bull-origins`);
			return new Map((response.data.origins as BullOrigin[]).map((origin) => [origin.caravan_id, origin]));
		}
	});
}
