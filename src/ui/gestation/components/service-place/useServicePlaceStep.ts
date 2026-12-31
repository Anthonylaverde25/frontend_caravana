import { useEffect, useMemo, useState } from 'react';
import {
	type PlaceDecisionPayload,
	type PlaceGroup,
	type ServicePlace,
	useServiceStartReview
} from '@/features/gestation/hooks/useServiceStartReview';
import { missingAnswersNotice } from '@/core/service-orders/domain/rules/missingAnswers';
import { placeParams } from '@/core/service-orders/domain/rules/servicePlace';
import { usePaddocks } from '@/features/paddocks/hooks/usePaddocks';
import { usePlaceDecisions } from './usePlaceDecisions';

const NO_GROUPS: PlaceGroup[] = [];
const NO_IDS: number[] = [];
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
	/** Other batches served from the start, with batchId (bulls let out on a whole paddock). */
	otherServedBatchIds?: number[];
	serviceMethod?: 'NATURAL' | 'AI';
	/** Planned for later: only what the heifers are for is asked now. */
	planning?: boolean;
	/** The females picked one by one (AI, controlled service): the place is not reviewed. */
	pickedFemaleIds?: number[];
}

/**
 * The place of a natural service and its review (Potreros P12, P8): the place chosen, what the API
 * finds there with the answers given so far, and the part of the start payload they make.
 */
export function useServicePlaceStep({
	enabled,
	batchId,
	serviceOrderId,
	startDate,
	endDate,
	maleIds,
	initialPlace,
	otherServedBatchIds = NO_IDS,
	serviceMethod,
	planning,
	pickedFemaleIds
}: ServicePlaceStepOptions) {
	const [place, setPlace] = useState<ServicePlace>(initialPlace ?? WHERE_BATCH_IS);
	const [placeError, setPlaceError] = useState<string | undefined>();
	// Where the batch is today, learnt from the review read on that choice.
	const [currentPaddockName, setCurrentPaddockName] = useState<string | null | undefined>(undefined);
	const decisions = usePlaceDecisions();

	const review = useServiceStartReview({
		batchId,
		serviceOrderId,
		startDate,
		endDate,
		place,
		maleIds,
		servedBatchIds:
			!serviceOrderId && batchId && otherServedBatchIds.length > 0 ? [batchId, ...otherServedBatchIds] : undefined,
		serviceMethod,
		planning,
		pickedFemaleIds,
		decisions: decisions.forReview,
		enabled
	});
	const reading = review.data?.place ?? null;
	const groups = reading?.groups ?? NO_GROUPS;
	const blocks = useMemo(() => groups.filter((g) => g.severity === 'BLOCK'), [groups]);
	const questions = useMemo(() => groups.filter((g) => g.severity === 'DECIDE'), [groups]);

	// Other batches, another start: the answers were about another question.
	const servedKey = [batchId, serviceOrderId, ...otherServedBatchIds].join(',');
	const { reset } = decisions;
	useEffect(() => {
		reset();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [servedKey]);

	const { data: paddocks } = usePaddocks(true);
	const chosenPaddockName =
		place.mode === 'PADDOCK' && place.paddockId
			? (paddocks?.find((p) => p.id === place.paddockId)?.name ?? null)
			: null;

	useEffect(() => {
		// A planned order that changed paddock says where the batch is today in its differences.
		const moved = review.data?.plan_differences?.find((d) => d.code === 'PADDOCK');

		if (moved) {
			const today = moved.today && typeof moved.today === 'object' ? moved.today : null;
			setCurrentPaddockName(today?.name ?? null);
		} else if (place.mode === 'WHERE_BATCH_IS' && review.data?.place && !review.isPlaceholderData) {
			setCurrentPaddockName(review.data.place.paddock?.name ?? null);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [place.mode, review.data]);

	const choose = (next: ServicePlace) => {
		setPlace(next);
		setPlaceError(undefined);
		decisions.reset();
	};

	/** The place itself, before any question: it is chosen, read, and nothing there stops the start. */
	const validatePlace = (): string | null => {
		if (place.mode === 'PADDOCK' && !place.paddockId) {
			setPlaceError('Elegí el potrero del servicio.');
			return 'Elegí el potrero del servicio.';
		}

		if (review.isLoading || review.isFetching) return 'Esperá a que termine la revisión del lugar.';

		return blocks[0]?.message ?? null;
	};

	/** The place and every question, on the confirm click: the first thing still missing, or null. */
	const validate = (): string | null => {
		const problem = validatePlace();

		if (problem) return problem;

		const missing = reading?.missing ?? {};
		decisions.setErrors(missing);
		return missingAnswersNotice(missing);
	};

	const payload = (): {
		paddock_id?: number | null;
		unregistered_place?: 1;
		place_decisions: PlaceDecisionPayload[];
	} => ({
		...placeParams(place),
		place_decisions: decisions.payload(groups)
	});

	return {
		place,
		choose,
		placeError,
		currentPaddockName,
		chosenPaddockName,
		review,
		reading,
		blocks,
		questions,
		/** The review is being read again: what is on screen may still change. */
		stale: !review.data || review.isPlaceholderData || review.isFetching,
		decisions,
		validatePlace,
		validate,
		payload
	};
}

export type ServicePlaceStep = ReturnType<typeof useServicePlaceStep>;
