import { useEffect, useState } from 'react';
import {
	placeParams,
	type PlaceGroup,
	type ServicePlace,
	useServiceStartReview
} from '@/features/gestation/hooks/useServiceStartReview';
import { usePlaceDecisions, type PlaceDecisionPayload } from './usePlaceDecisions';

const NO_GROUPS: PlaceGroup[] = [];
const WHERE_BATCH_IS: ServicePlace = { mode: 'WHERE_BATCH_IS' };

interface ServicePlaceStepOptions {
	/** Read the review only while the step is on screen. */
	enabled: boolean;
	batchId?: number;
	serviceOrderId?: number;
	startDate: string;
	endDate?: string;
	maleIds: number[];
	/** The place the step opens with (a planned order opens on its planned paddock). */
	initialPlace?: ServicePlace;
}

/**
 * The place of a natural service and its review (Potreros P12, P8): the place chosen, the groups
 * the API finds there, the answer to each, and the part of the start payload they make.
 */
export function useServicePlaceStep({
	enabled,
	batchId,
	serviceOrderId,
	startDate,
	endDate,
	maleIds,
	initialPlace
}: ServicePlaceStepOptions) {
	const [place, setPlace] = useState<ServicePlace>(initialPlace ?? WHERE_BATCH_IS);
	const [placeError, setPlaceError] = useState<string | undefined>();
	// Where the batch is today, learnt from the review read on that choice.
	const [currentPaddockName, setCurrentPaddockName] = useState<string | null | undefined>(undefined);

	const review = useServiceStartReview({ batchId, serviceOrderId, startDate, endDate, place, maleIds, enabled });
	const decisions = usePlaceDecisions(review.data?.place?.groups ?? NO_GROUPS);

	useEffect(() => {
		// A planned order that changed paddock says where the batch is today in its differences.
		const moved = review.data?.plan_differences?.find((d) => d.code === 'PADDOCK');

		if (moved) {
			const today = moved.today && typeof moved.today === 'object' ? moved.today : null;
			setCurrentPaddockName(today?.name ?? null);
		} else if (place.mode === 'WHERE_BATCH_IS' && review.data?.place && !review.isPlaceholderData) {
			setCurrentPaddockName(review.data.place.paddock?.name ?? null);
		}
	}, [place.mode, review.data]);

	const choose = (next: ServicePlace) => {
		setPlace(next);
		setPlaceError(undefined);
		decisions.setErrors({});
	};

	/** Checked on the start click: the first thing still missing, or null. */
	const validate = (): string | null => {
		if (place.mode === 'PADDOCK' && !place.paddockId) {
			setPlaceError('Elegí el potrero del servicio.');
			return 'Elegí el potrero del servicio.';
		}

		if (review.isLoading || review.isFetching) return 'Esperá a que termine la revisión del lugar.';

		const first = Object.values(decisions.check())[0];
		return first ?? null;
	};

	const payload = (): {
		paddock_id?: number | null;
		unregistered_place?: 1;
		place_decisions: PlaceDecisionPayload[];
	} => ({
		...placeParams(place),
		place_decisions: decisions.payload()
	});

	return { place, choose, placeError, currentPaddockName, review, decisions, validate, payload };
}

export type ServicePlaceStep = ReturnType<typeof useServicePlaceStep>;
