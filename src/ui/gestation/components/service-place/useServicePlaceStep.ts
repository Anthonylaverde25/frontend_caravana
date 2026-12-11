import { useEffect, useMemo, useState } from 'react';
import {
	placeParams,
	type PlaceGroup,
	type ServicePlace,
	useServiceStartReview
} from '@/features/gestation/hooks/useServiceStartReview';
import { usePaddocks } from '@/features/paddocks/hooks/usePaddocks';
import { placeSummaryLines } from './placeSummary';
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
	/** Other batches served from the start, with batchId (bulls let out on a whole paddock). */
	otherServedBatchIds?: number[];
}

const NO_IDS: number[] = [];

/** A batch whose empty females go out with the bulls, and how many of them. */
export interface ExposedLot {
	batchId: number;
	name: string;
	females: number;
}

/** What the bulls are let out with once the place is answered: the real ratio of the service (M2). */
export interface PlaceExposure {
	bulls: number;
	females: number;
	lots: ExposedLot[];
	/** The review is being read again: the figures may still change. */
	stale: boolean;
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
	initialPlace,
	otherServedBatchIds = NO_IDS
}: ServicePlaceStepOptions) {
	const [place, setPlace] = useState<ServicePlace>(initialPlace ?? WHERE_BATCH_IS);
	const [placeError, setPlaceError] = useState<string | undefined>();
	// Where the batch is today, learnt from the review read on that choice.
	const [currentPaddockName, setCurrentPaddockName] = useState<string | null | undefined>(undefined);

	// Other batches of the place the user adds to the service: read as served, so the review asks
	// about their own unfit females too (the backend settles the start the same way).
	const [includedIds, setIncludedIds] = useState<number[]>([]);
	// The «another batch here» block of each batch, as last read: once added, the review lists the
	// batch as served and no longer sends the block the user answered on.
	const [remembered, setRemembered] = useState<Record<number, PlaceGroup>>({});

	const review = useServiceStartReview({
		batchId,
		serviceOrderId,
		startDate,
		endDate,
		place,
		maleIds,
		servedBatchIds:
			!serviceOrderId && batchId && otherServedBatchIds.length + includedIds.length > 0
				? [batchId, ...otherServedBatchIds, ...includedIds]
				: undefined,
		enabled
	});
	const serverGroups = review.data?.place?.groups ?? NO_GROUPS;
	const isPlaceholder = review.isPlaceholderData;

	useEffect(() => {
		if (isPlaceholder) return;

		const fresh = serverGroups.filter((g) => g.kind === 'OTHER_BATCH' && g.batch);

		if (fresh.length === 0) return;

		setRemembered((prev) => {
			const next = { ...prev };
			fresh.forEach((g) => {
				next[g.batch!.id] = g;
			});
			return next;
		});
	}, [serverGroups, isPlaceholder]);

	const groups = useMemo(() => {
		const keys = new Set(serverGroups.map((g) => g.key));
		// Kept while added, and while the review is read again, so the answer given is not lost.
		const kept = Object.values(remembered).filter(
			(g) => !keys.has(g.key) && (isPlaceholder || includedIds.includes(g.batch!.id))
		);
		// A batch added is told by its own block: its «entran al servicio» line is not repeated.
		const shown = serverGroups.filter((g) => !(g.kind === 'SERVED' && g.batch && includedIds.includes(g.batch.id)));
		return [...kept, ...shown];
	}, [serverGroups, remembered, includedIds, isPlaceholder]);

	const decisions = usePlaceDecisions(groups);

	useEffect(() => {
		const next = groups
			.filter((g) => g.kind === 'OTHER_BATCH' && g.batch && decisions.drafts[g.key]?.action === 'INCLUDE')
			.map((g) => g.batch!.id)
			.sort((a, b) => a - b);
		setIncludedIds((prev) => (prev.length === next.length && prev.every((id, i) => id === next[i]) ? prev : next));
	}, [groups, decisions.drafts]);

	// Every batch served (read from the review) plus the ones added in this step and not read
	// again yet: the ratio of the bull step only knew the batch the wizard started from.
	const exposure = useMemo<PlaceExposure>(() => {
		const lots = new Map<number, ExposedLot>();
		serverGroups.forEach((g) => {
			if (g.kind === 'SERVED' && g.batch) {
				lots.set(g.batch.id, { batchId: g.batch.id, name: g.batch.name, females: g.counts?.apt ?? 0 });
			}
		});
		groups.forEach((g) => {
			if (
				g.kind === 'OTHER_BATCH' &&
				g.batch &&
				decisions.drafts[g.key]?.action === 'INCLUDE' &&
				!lots.has(g.batch.id)
			) {
				lots.set(g.batch.id, { batchId: g.batch.id, name: g.batch.name, females: g.counts?.apt ?? 0 });
			}
		});
		const shown = [...lots.values()].filter((lot) => lot.females > 0);

		return {
			bulls: maleIds.length,
			females: shown.reduce((sum, lot) => sum + lot.females, 0),
			lots: shown,
			stale: isPlaceholder || review.isFetching
		};
	}, [serverGroups, groups, decisions.drafts, maleIds.length, isPlaceholder, review.isFetching]);

	const { data: paddocks } = usePaddocks(true);

	// «Qué va a pasar» in the place (M5): the place read plus each answer given in the review.
	const summary = useMemo(() => {
		const nameOf = (id: number) => paddocks?.find((p) => p.id === id)?.name ?? null;
		const chosen = place.mode === 'PADDOCK' && place.paddockId ? nameOf(place.paddockId) : null;
		return {
			/** The paddock chosen in «¿Dónde se hace el servicio?», known before any review. */
			chosenPaddockName: chosen,
			lines: placeSummaryLines({
				place,
				paddockName: review.data?.place?.paddock?.name ?? chosen,
				groups,
				drafts: decisions.drafts,
				paddockNameOf: nameOf
			}),
			stale: !review.data || isPlaceholder || review.isFetching
		};
	}, [paddocks, place, review.data, groups, decisions.drafts, isPlaceholder, review.isFetching]);

	/** The review as the panel draws it: the groups read plus the blocks of the batches added. */
	const shownReview = useMemo(
		() => (review.data?.place ? { ...review.data, place: { ...review.data.place, groups } } : review.data),
		[review.data, groups]
	);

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
		setIncludedIds([]);
		setRemembered({});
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

	return {
		place,
		choose,
		placeError,
		currentPaddockName,
		review,
		shownReview,
		decisions,
		exposure,
		summary,
		validate,
		payload
	};
}

export type ServicePlaceStep = ReturnType<typeof useServicePlaceStep>;
