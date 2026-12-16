import { keepPreviousData, useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';

/** What a group of the place review asks for (Potreros P12). */
export type PlaceAction =
	| 'SET_ASIDE'
	| 'ACCEPT'
	| 'MOVE'
	| 'INCLUDE'
	| 'BULL_GOES'
	| 'BULL_STAYS'
	| 'TO_REPLACEMENT'
	| 'DECIDE_LATER';

/** A group of animals standing where the bulls go out, with what the start needs from the user. */
export interface PlaceGroup {
	key: string;
	kind:
		| 'OTHER_ORDER'
		| 'QUARANTINE'
		| 'FERTILE_MALES'
		| 'UNFIT_IN_SERVED'
		| 'OTHER_BATCH'
		/** The paddock a batch is moved out to has the bulls of another service. */
		| 'ENTRY_ELSEWHERE'
		/** A bull of the planned service the batch gives up by going in with other bulls. */
		| 'PLAN_BULL'
		/** Heifers with another destination on record, or none: what they are for now. */
		| 'HEIFERS'
		| 'HEIFER_WEIGHT'
		| 'SERVED'
		| 'BYSTANDERS';
	/** BLOCK stops the start, DECIDE waits for a decision, INFO is only shown. */
	severity: 'BLOCK' | 'DECIDE' | 'INFO';
	batch: { id: number; name: string } | null;
	message: string;
	caravans: { id: number; tag: string; reason?: string }[];
	options: PlaceAction[];
	/** Suggested, never marked: the user answers every question. */
	default: PlaceAction | null;
	counts: Record<string, number> | null;
	/** Why an option is missing. */
	note: string | null;
	answer: PlaceAction | null;
}

/** The answer to one question, as the API takes it. */
export interface PlaceDecisionPayload {
	group: string;
	action: PlaceAction;
	destination_batch_id?: number;
	destination_paddock_id?: number;
	reason?: string;
}

/** A place read with the answers given so far: what is still missing and what will happen. */
export interface PlaceReading {
	groups: PlaceGroup[];
	/** Group key → what its answer still needs; empty when it can go ahead. */
	missing: Record<string, string>;
	/** Who else is there and takes no part. */
	notices: string[];
	/** «Qué va a pasar», one sentence per consequence. */
	outcome: string[];
	exposure: { bulls: number; females: number };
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
	place: (PlaceReading & { paddock: { id: number; name: string } | null }) | null;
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
