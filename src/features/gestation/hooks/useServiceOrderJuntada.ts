import { keepPreviousData, useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import type { MovePlaceReview } from '@/features/paddocks/hooks/useMovePlaceReview';
import type { PlaceDecisionPayload } from './useServiceStartReview';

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

/** The paddock its females leave to may have the bulls of another service: how they stay with them. */
export function useFemalesOutReview(
	orderId: number | undefined,
	paddockId: number | null,
	date: string,
	decisions: PlaceDecisionPayload[]
) {
	return useQuery({
		queryKey: ['service-orders', orderId, 'juntada', 'females-out', paddockId, date, decisions],
		enabled: Boolean(orderId) && paddockId !== null && !!date,
		staleTime: 0,
		placeholderData: keepPreviousData,
		queryFn: async () => {
			const response = await axiosInstance.get(`/service-orders/${orderId}/juntada`, {
				params: { paddock_id: paddockId, date, place_decisions: decisions }
			});
			return (response.data.place_review ?? null) as MovePlaceReview | null;
		}
	});
}
