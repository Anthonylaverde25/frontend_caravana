import { keepPreviousData, useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';

/** What a group of the place review asks for (Potreros P12). */
export type PlaceAction = 'SET_ASIDE' | 'ACCEPT' | 'MOVE' | 'INCLUDE' | 'CHANGE_PLACE';

/** A group of animals standing where the bulls go out, with what the start needs from the user. */
export interface PlaceGroup {
	key: string;
	kind: 'OTHER_ORDER' | 'QUARANTINE' | 'FERTILE_MALES' | 'UNFIT_IN_SERVED' | 'OTHER_BATCH' | 'SERVED' | 'BYSTANDERS';
	/** BLOCK stops the start, DECIDE waits for a decision, INFO is only shown. */
	severity: 'BLOCK' | 'DECIDE' | 'INFO';
	batch: { id: number; name: string } | null;
	message: string;
	caravans: { id: number; tag: string; reason?: string }[];
	options: PlaceAction[];
	default: PlaceAction | null;
	counts: Record<string, number> | null;
}

/** What changed since a planned order was planned (P8). */
export interface PlanDifference {
	code: 'PADDOCK' | 'HEADS' | 'BULL_NOT_FIT';
	message: string;
	planned?: { id: number; name: string } | number;
	today?: { id: number; name: string } | number | null;
	bull?: { id: number; tag: string };
	options: ('STAY_WHERE_IT_IS' | 'MOVE_TO_PLANNED' | 'REMOVE' | 'PICK_OTHER')[];
}

export interface ServiceStartReview {
	place: { paddock: { id: number; name: string } | null; groups: PlaceGroup[] } | null;
	can_start: boolean;
	blockers: { code: string; message: string; group?: string }[];
	plan_differences?: PlanDifference[];
}

/** Where the bulls go out: where the batch is, another paddock, or a place not registered. */
export type ServicePlace =
	| { mode: 'WHERE_BATCH_IS' }
	| { mode: 'PADDOCK'; paddockId: number | null }
	| { mode: 'UNREGISTERED' };

/** The place as the API takes it (start-review, start-service, start of a planned order). */
export function placeParams(place: ServicePlace): { paddock_id?: number | null; unregistered_place?: 1 } {
	if (place.mode === 'PADDOCK') return { paddock_id: place.paddockId };

	if (place.mode === 'UNREGISTERED') return { unregistered_place: 1 };

	return {};
}

export interface ServiceStartReviewParams {
	batchId?: number;
	/** A planned order is reviewed as planned, with what changed since (P8). */
	serviceOrderId?: number;
	startDate: string;
	endDate?: string;
	place: ServicePlace;
	maleIds?: number[];
	servedBatchIds?: number[];
	enabled: boolean;
}

/**
 * The review before a natural service starts: the groups of the place (P12) and, for a planned
 * order, the differences with the plan. Read again whenever the place, the bulls or the date change.
 */
export function useServiceStartReview(params: ServiceStartReviewParams) {
	const { activeCompanyId } = useCompany();
	const { batchId, serviceOrderId, startDate, endDate, place, maleIds = [], servedBatchIds = [], enabled } = params;
	const waitsForPaddock = place.mode === 'PADDOCK' && place.paddockId === null;

	return useQuery({
		queryKey: [
			'service-orders',
			'start-review',
			activeCompanyId,
			batchId,
			serviceOrderId,
			startDate,
			endDate,
			place,
			maleIds,
			servedBatchIds
		],
		queryFn: async () => {
			const response = await axiosInstance.get('/service-orders/start-review', {
				params: {
					...(serviceOrderId
						? { service_order_id: serviceOrderId }
						: { batch_id: batchId, service_method: 'NATURAL' }),
					start_date: startDate,
					end_date: endDate || undefined,
					...placeParams(place),
					male_caravan_ids: maleIds.length > 0 ? maleIds : undefined,
					served_batch_ids: servedBatchIds.length > 0 ? servedBatchIds : undefined
				}
			});
			return response.data as ServiceStartReview;
		},
		// What stands in the place changes outside this screen: read it fresh on every open.
		staleTime: 0,
		// Keep the last reading on screen while a change of place, bulls or date is read again.
		placeholderData: keepPreviousData,
		refetchOnMount: 'always',
		enabled:
			enabled && activeCompanyId != null && !!startDate && (!!batchId || !!serviceOrderId) && !waitsForPaddock
	});
}
