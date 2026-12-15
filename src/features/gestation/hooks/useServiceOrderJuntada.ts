import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';

export interface JuntadaBull {
	id: number;
	tag: string;
}

/** Another order sharing the paddock, with the bulls of each side. */
export interface JuntadaSide {
	order_id: number;
	code: string;
	own_bulls: JuntadaBull[];
	other_bulls: JuntadaBull[];
}

/** What ending a service means where it shares a paddock (a juntada). */
export interface ServiceOrderJuntada {
	paddock: { id: number; name: string | null } | null;
	sides: JuntadaSide[];
	/** The order's batches still in that paddock. */
	batches: { id: number; name: string }[];
	/** True when its females are still with another order's bulls: the user says if they leave or stay. */
	requires_choice: boolean;
}

export type FemalesAfterService = 'MOVE_OUT' | 'STAY_WITH_BULLS';

/** The paddock an order shares with another one, read before withdrawing its torada. */
export function useServiceOrderJuntada(orderId: number | null | undefined, enabled = true) {
	return useQuery({
		queryKey: ['service-orders', orderId, 'juntada'],
		enabled: enabled && Boolean(orderId),
		queryFn: async () => (await axiosInstance.get(`/service-orders/${orderId}/juntada`)).data as ServiceOrderJuntada
	});
}
