import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';

/** What an open incident still takes (Potreros 2.6); a resolved one takes nothing. */
export type ServiceIncidentAction = 'SET_ASIDE' | 'VIEW_ORDER' | 'REGISTER_SERVICE' | 'ALREADY_SEPARATED' | 'BULLS_SEPARATED';

/** An incident of a service, with an order or (a crossing) only in a paddock. */
export interface ServiceIncident {
	id: number;
	service_order_id: number | null;
	type: string;
	type_label: string;
	female_caravan_id: number | null;
	female_identification: string | null;
	paddock: { id: number; name: string | null } | null;
	detail: string;
	metadata: Record<string, unknown>;
	status: 'OPEN' | 'RESOLVED';
	status_label: string;
	actions: ServiceIncidentAction[];
	resolution: string | null;
	resolved_at: string | null;
	created_at: string | null;
}

/** Where the service was between two dates (P18); paddock null = a place not registered. */
export interface ServiceOrderLocation {
	id: number;
	place: string;
	paddock: { id: number; name: string | null } | null;
	entered_on: string;
	left_on: string | null;
	source: string;
	source_label: string;
	moved_by: string | null;
}

/** A bull of no order that shared the paddock with the females of the service. */
export interface LooseBull {
	id: number;
	tag: string;
	batch: { id: number; name: string } | null;
	paddock: { id: number; name: string | null };
	from: string;
	/** null: still with them. */
	until: string | null;
}

export interface ServiceOrderPlace {
	locations: ServiceOrderLocation[];
	incidents: ServiceIncident[];
	/** Who was set aside for this service: voiding the order does not bring them back. One sentence per batch. */
	set_aside_notices: string[];
	loose_bulls: LooseBull[];
}

export const serviceIncidentKeys = {
	place: (companyId: number | null, orderId: number | null | undefined) =>
		['service-orders', 'place', companyId, orderId] as const
};

/** The place timeline and the incidents of an order, for its detail. */
export function useServiceOrderPlace(orderId: number | null | undefined) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: serviceIncidentKeys.place(activeCompanyId, orderId),
		queryFn: async () => (await axiosInstance.get(`/service-orders/${orderId}/place`)).data as ServiceOrderPlace,
		enabled: activeCompanyId != null && !!orderId
	});
}

/** An incident changes orders, batches, paddocks and caravans: everything that shows them reads again. */
function useRefreshAfterIncident() {
	const queryClient = useQueryClient();

	return () => {
		['service-orders', 'batches', 'caravans', 'paddocks'].forEach((key) =>
			queryClient.invalidateQueries({ queryKey: [key] })
		);
	};
}

/** «Apartarlas»: the females of the incident go to a batch away from the bulls. */
export function useSetAsideIncident() {
	const refresh = useRefreshAfterIncident();

	return useMutation({
		mutationFn: async ({
			orderId,
			incidentId,
			destinationBatchId
		}: {
			orderId: number;
			incidentId: number;
			destinationBatchId: number;
		}) =>
			(
				await axiosInstance.post(`/service-orders/${orderId}/incidents/${incidentId}/set-aside`, {
					destination_batch_id: destinationBatchId
				})
			).data as { message: string; set_aside: string[] },
		onSuccess: refresh
	});
}

/** «Ya se separaron»: a crossing closed without a service. */
export function useResolveServiceIncident() {
	const refresh = useRefreshAfterIncident();

	return useMutation({
		mutationFn: async ({ incidentId, resolution }: { incidentId: number; resolution: string }) =>
			(await axiosInstance.post(`/service-incidents/${incidentId}/resolve`, { resolution })).data,
		onSuccess: refresh
	});
}

/** «Ya los separé»: loose bulls that arrived where a service is. */
export function useMarkBullsSeparated() {
	const refresh = useRefreshAfterIncident();

	return useMutation({
		mutationFn: async ({
			incidentId,
			wereTogether,
			separatedOn
		}: {
			incidentId: number;
			wereTogether: boolean;
			separatedOn: string | null;
		}) =>
			(
				await axiosInstance.post(`/service-incidents/${incidentId}/bulls-separated`, {
					were_together: wereTogether,
					...(separatedOn ? { separated_on: separatedOn } : {})
				})
			).data,
		onSuccess: refresh
	});
}

/** «Registrar como servicio»: the crossing (or the conception outside its service) becomes a registered service. */
export function useRegisterServiceFromIncident() {
	const refresh = useRefreshAfterIncident();

	return useMutation({
		mutationFn: async ({
			incidentId,
			startDate,
			endDate
		}: {
			incidentId: number;
			startDate: string;
			endDate: string;
		}) =>
			(
				await axiosInstance.post(`/service-incidents/${incidentId}/register-service`, {
					start_date: startDate,
					end_date: endDate
				})
			).data as { data: { id: number; code: string }[] },
		onSuccess: refresh
	});
}
