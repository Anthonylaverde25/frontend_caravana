import { keepPreviousData, useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { PlaceDecisionPayload, ServicePlace, ServiceStartReview } from '@/core/service-orders/domain/entities/ServicePlace';
import { placeParams } from '@/core/service-orders/domain/rules/servicePlace';

export type {
	PlaceAction,
	PlaceDecisionPayload,
	PlaceGroup,
	PlaceReading,
	PlanDifference,
	ServicePlace,
	ServiceStartReview
} from '@/core/service-orders/domain/entities/ServicePlace';

export interface ServiceStartReviewParams {
	batchId?: number;
	/** A planned order is reviewed as planned, with what changed since (P8). */
	serviceOrderId?: number;
	startDate: string;
	endDate?: string;
	place: ServicePlace;
	maleIds?: number[];
	servedBatchIds?: number[];
	serviceMethod?: 'NATURAL' | 'AI';
	/** Kept for later: its place is reviewed on the day, only the heifers are asked about now. */
	planning?: boolean;
	/** The females picked one by one (AI, controlled service): only they are asked about. */
	pickedFemaleIds?: number[];
	/** The answers given so far: one may open another question. */
	decisions?: PlaceDecisionPayload[];
	enabled: boolean;
}

/**
 * The review before a natural service starts: the groups of the place (P12) and, for a planned
 * order, the differences with the plan. Read again whenever the place, the bulls, the date or an
 * answer change.
 */
export function useServiceStartReview(params: ServiceStartReviewParams) {
	const { activeCompanyId } = useCompany();
	const { batchId, serviceOrderId, startDate, endDate, place, maleIds = [], servedBatchIds = [], decisions = [], enabled } = params;
	const { serviceMethod = 'NATURAL', planning = false, pickedFemaleIds } = params;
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
			servedBatchIds,
			serviceMethod,
			planning,
			pickedFemaleIds,
			decisions
		],
		queryFn: async () => {
			const response = await axiosInstance.post('/service-orders/start-review', {
				...(serviceOrderId
					? { service_order_id: serviceOrderId }
					: { batch_id: batchId, service_method: serviceMethod }),
				start_date: startDate,
				...(endDate ? { end_date: endDate } : {}),
				...placeParams(place),
				...(maleIds.length > 0 ? { male_caravan_ids: maleIds } : {}),
				...(servedBatchIds.length > 0 ? { served_batch_ids: servedBatchIds } : {}),
				...(planning ? { planning: true } : {}),
				...(pickedFemaleIds
					? {
							is_controlled_service: serviceMethod === 'NATURAL',
							selected_female_caravan_ids: pickedFemaleIds
						}
					: {}),
				place_decisions: decisions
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
