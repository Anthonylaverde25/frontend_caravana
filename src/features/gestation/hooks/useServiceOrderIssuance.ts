import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import type {
	BullFreeFrom,
	BullLocation,
	BullRetiredForHealth,
	BusyBull,
	PendingTactoFemale
} from '@/core/service-orders/domain/entities/ServiceBull';
import type {
	IssuedServiceOrders,
	IssueServiceOrdersPayload,
	RegisterServiceOrdersPayload,
	SavedServiceOrder,
	StartPlannedPayload,
	UpdatePlannedPayload
} from '@/core/service-orders/domain/entities/ServiceOrderPayloads';
import { busyBullsOn } from '@/core/service-orders/domain/rules/bullAvailability';
import type { ServiceOrderRejectedError } from '@/core/service-orders/domain/errors/ServiceOrderErrors';
import { serviceOrderRepository } from '../serviceOrderRepository';

export type {
	BullLocation,
	BullRetiredForHealth,
	BusyBull,
	PendingTactoFemale
} from '@/core/service-orders/domain/entities/ServiceBull';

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

	return useMutation<IssuedServiceOrders, ServiceOrderRejectedError, IssueServiceOrdersPayload>({
		mutationFn: (payload) => serviceOrderRepository.issue(payload),
		onSuccess: refresh
	});
}

/** "Registrar orden": services that already ended in the field. */
export function useRegisterServiceOrders() {
	const refresh = useRefreshOrders();

	return useMutation<SavedServiceOrder[], ServiceOrderRejectedError, RegisterServiceOrdersPayload>({
		mutationFn: (payload) => serviceOrderRepository.register(payload),
		onSuccess: refresh
	});
}

/** "Iniciar" a planned order; answers its warnings. */
export function useStartPlannedServiceOrder() {
	const refresh = useRefreshOrders();

	return useMutation<string[], ServiceOrderRejectedError, { id: number; payload: StartPlannedPayload }>({
		mutationFn: ({ id, payload }) => serviceOrderRepository.startPlanned(id, payload),
		onSuccess: refresh
	});
}

/** "Editar" a planned order; answers its warnings. */
export function useUpdatePlannedServiceOrder() {
	const refresh = useRefreshOrders();

	return useMutation<string[], ServiceOrderRejectedError, { id: number; payload: UpdatePlannedPayload }>({
		mutationFn: ({ id, payload }) => serviceOrderRepository.updatePlanned(id, payload),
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

/**
 * Bulls serving in an active order, by caravan id, so the sheets mark them before they are picked.
 * With the day of the service, also the ones that were elsewhere on it.
 */
export function useBusyBulls(enabled = true, onDay?: string) {
	const select = useCallback(
		(read: { bulls: BusyBull[]; free_from?: BullFreeFrom[] }) => busyBullsOn(read.bulls, read.free_from ?? [], onDay),
		[onDay]
	);

	return useQuery({
		queryKey: ['service-orders', 'busy-bulls'],
		enabled,
		queryFn: async () => {
			const response = await axiosInstance.get<{ bulls: BusyBull[]; free_from?: BullFreeFrom[] }>(
				'/service-orders/busy-bulls'
			);
			return response.data;
		},
		select
	});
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
