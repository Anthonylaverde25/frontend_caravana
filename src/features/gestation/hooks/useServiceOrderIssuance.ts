import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import type { PlaceDecisionPayload } from './useServiceStartReview';
import type { ServiceMethod, ServiceOrder } from './useServiceOrders';

export interface IssueLotPayload {
	batch_id: number;
	service_type: 'single' | 'multi' | 'rotation';
	is_controlled_service: boolean;
	male_caravan_ids: number[];
	/** Absent in a natural service: every empty female of the batch. */
	selected_female_caravan_ids?: number[];
	planned_semen?: { female_caravan_id: number; item_id: number }[];
	/** Natural service (Potreros H2): where the bulls go out; a future start keeps it as the planned paddock. */
	paddock_id?: number | null;
	unregistered_place?: 1;
	/** The answer to each group of the place review (P12). */
	place_decisions?: { group: string; action: string; destination_batch_id?: number; destination_paddock_id?: number; reason?: string }[];
}

export interface IssueServiceOrdersPayload {
	service_method: ServiceMethod;
	start_date: string;
	end_date?: string | null;
	observations?: string | null;
	employee_id?: number | null;
	lots: IssueLotPayload[];
	/** Include the females that would not rest enough after calving before the service ends. */
	accept_not_rested?: boolean;
}

export interface RegisterBullStayPayload {
	male_caravan_id: number;
	origin_batch_id: number | '';
	joined_at: string;
	retired_at: string;
	destination_batch_id: number | '';
}

export interface RegisterServiceOrdersPayload {
	service_method: ServiceMethod;
	start_date: string;
	end_date: string;
	observations?: string | null;
	employee_id?: number | null;
	completed_by_employee_id?: number | null;
	lots: { batch_id: number; female_caravan_ids: number[]; bulls: RegisterBullStayPayload[] }[];
}

export interface BullLocation {
	caravan_id: number;
	/** Where its movements put it on the day asked. */
	batch_id: number | null;
	current_batch_id: number | null;
	/** It moved after the service: the batch it is in today does not change. */
	moved_after: boolean;
}

export interface UpdatePlannedPayload {
	start_date: string;
	end_date: string | null;
	observations: string | null;
	employee_id?: number | null;
	male_caravan_ids: number[];
	/** What the heifers are for now, when the review asks it. */
	place_decisions?: PlaceDecisionPayload[];
}

function useRefreshOrders() {
	const queryClient = useQueryClient();

	return () => {
		queryClient.invalidateQueries({ queryKey: ['service-orders'] });
		queryClient.invalidateQueries({ queryKey: ['batches'] });
		queryClient.invalidateQueries({ queryKey: ['caravans'] });
		queryClient.invalidateQueries({ queryKey: ['gestation'] });
	};
}

/** "Nueva orden": one order per batch; today or earlier starts it, a future day leaves it planned. */
export function useIssueServiceOrders() {
	const refresh = useRefreshOrders();

	return useMutation({
		mutationFn: async (payload: IssueServiceOrdersPayload) => {
			const response = await axiosInstance.post('/service-orders/issue', payload);
			return response.data as { orders: ServiceOrder[]; planned: boolean; warnings: string[] };
		},
		onSuccess: refresh
	});
}

/** "Registrar orden": services that already ended in the field. */
export function useRegisterServiceOrders() {
	const refresh = useRefreshOrders();

	return useMutation({
		mutationFn: async (payload: RegisterServiceOrdersPayload) => {
			const response = await axiosInstance.post('/service-orders/register', payload);
			return response.data as { orders: ServiceOrder[] };
		},
		onSuccess: refresh
	});
}

export function useStartPlannedServiceOrder() {
	const refresh = useRefreshOrders();

	return useMutation({
		// The place, the bulls of the day and the answers to the place review (Potreros P8, P12).
		mutationFn: async ({ id, startDate, extra = {} }: { id: number; startDate: string; extra?: Record<string, unknown> }) => {
			const response = await axiosInstance.post(`/service-orders/${id}/start`, { start_date: startDate, ...extra });
			return response.data as { order: ServiceOrder; warnings: string[] };
		},
		onSuccess: refresh
	});
}

export function useUpdatePlannedServiceOrder() {
	const refresh = useRefreshOrders();

	return useMutation({
		mutationFn: async ({ id, payload }: { id: number; payload: UpdatePlannedPayload }) => {
			const response = await axiosInstance.patch(`/service-orders/${id}/planned`, payload);
			return response.data as { order: ServiceOrder; warnings: string[] };
		},
		onSuccess: refresh
	});
}

/** Where a bull was on a day, to fill in its trip through a registered service. */
export async function fetchBullLocation(
	caravanId: number,
	onDay: string,
	movedAfter: string
): Promise<BullLocation | null> {
	const response = await axiosInstance.get('/service-orders/bull-locations', {
		params: { caravan_ids: [caravanId], on_day: onDay, moved_after: movedAfter }
	});
	return (response.data.locations as BullLocation[])[0] ?? null;
}

/** A bull serving today in an active order: no other order can take him. */
export interface BusyBull {
	caravan_id: number;
	identification: string;
	order_id: number;
	order_code: string;
	/** Day the bull joined the order. */
	since?: string | null;
	/** Where the service is today (P18); null with has_location = a place not registered. */
	paddock_name?: string | null;
	has_location?: boolean;
	/** The bull's own batch (his Torada). */
	batch_id?: number | null;
	/** His order's service ended with him still in the paddock: a new order started from a batch may take him. */
	left_alone?: boolean;
}

/** Bulls serving in an active order, by caravan id, so the sheets mark them before they are picked. */
export function useBusyBulls(enabled = true) {
	return useQuery({
		queryKey: ['service-orders', 'busy-bulls'],
		enabled,
		queryFn: async () => {
			const response = await axiosInstance.get('/service-orders/busy-bulls');
			return new Map((response.data.bulls as BusyBull[]).map((bull) => [bull.caravan_id, bull]));
		}
	});
}

/** A bull whose last exit from an order was for health, with nothing clearing him since. */
export interface BullRetiredForHealth {
	caravan_id: number;
	identification: string;
	order_id: number;
	order_code: string;
	retired_on: string;
	reason: string | null;
	reason_label: string;
}

/** Bulls the selectors ask about before offering them for a service again. */
export function useBullsRetiredForHealth(enabled = true) {
	return useQuery({
		queryKey: ['service-orders', 'bulls-retired-for-health'],
		enabled,
		queryFn: async () => {
			const response = await axiosInstance.get('/service-orders/bulls-retired-for-health');
			return new Map((response.data.bulls as BullRetiredForHealth[]).map((bull) => [bull.caravan_id, bull]));
		}
	});
}

/** A female that still owes her tacto to an open order. */
export interface PendingTactoFemale {
	caravan_id: number;
	order_id: number;
	order_code: string;
}

/** Who owes a tacto, by female: picked one by one she waits for it; in a natural service the sheet warns. */
export function usePendingTactoFemales(enabled: boolean) {
	return useQuery({
		queryKey: ['service-orders', 'pending-tacto-females'],
		enabled,
		queryFn: async () => {
			const response = await axiosInstance.get('/service-orders/pending-tacto-females');
			return new Map(
				(response.data.females as PendingTactoFemale[]).map((female) => [female.caravan_id, female])
			);
		}
	});
}
