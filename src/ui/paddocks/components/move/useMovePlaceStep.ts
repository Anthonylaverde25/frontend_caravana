import { useEffect, useMemo, useRef, useState } from 'react';
import type { MovePlaceDecision } from '@/core/paddocks/domain/repositories/IPaddockRepository';
import type { PlaceGroup, ServiceStartReview } from '@/features/gestation/hooks/useServiceStartReview';
import {
	useMovePlaceReview,
	type MovePlaceReview,
	type MovePlaceTarget
} from '@/features/paddocks/hooks/useMovePlaceReview';
import { usePaddocks } from '@/features/paddocks/hooks/usePaddocks';
import { placeSummaryLines } from '@/ui/gestation/components/service-place/placeSummary';
import { usePlaceDecisions } from '@/ui/gestation/components/service-place/usePlaceDecisions';

const NO_GROUPS: PlaceGroup[] = [];

interface MovePlaceStepOptions {
	target: MovePlaceTarget;
	date: string;
	bullsStay?: boolean;
	/** Two services in the target paddock: the one chosen for a batch without bulls. */
	joinOrderId?: number | null;
	/** Read only while the move's confirmation is on screen. */
	enabled: boolean;
	/** Called when the user changes an answer: what was missing may no longer be. */
	onAnswer?: () => void;
}

/**
 * The place review inside «Cambiar de potrero» and «Rotar»: the same groups and answers as
 * «Iniciar servicio» (PlaceReviewPanel), for the batches that meet the bulls in this move.
 */
export function useMovePlaceStep({ target, date, bullsStay, joinOrderId, enabled, onAnswer }: MovePlaceStepOptions) {
	const [includedIds, setIncludedIds] = useState<number[]>([]);
	// The «another batch here» block as last read: once added, the review asks about its unfit
	// females instead, and the answer given on the block must stay on screen.
	const [remembered, setRemembered] = useState<Record<number, PlaceGroup>>({});
	// The order and the paddock as last read: once every batch is added and nothing is left to ask,
	// the review comes back empty, and the blocks still on screen keep their heading.
	const [header, setHeader] = useState<Pick<MovePlaceReview, 'order' | 'paddock'> | null>(null);

	// A new confirmation starts with nothing added.
	useEffect(() => {
		if (enabled) return;

		setIncludedIds([]);
		setRemembered({});
		setHeader(null);
	}, [enabled]);

	const query = useMovePlaceReview({ target, date, bullsStay, includedBatchIds: includedIds, joinOrderId, enabled });
	const read = query.data ?? null;
	const serverGroups = read?.groups ?? NO_GROUPS;
	const isPlaceholder = query.isPlaceholderData;

	useEffect(() => {
		if (read) setHeader({ order: read.order, paddock: read.paddock });
	}, [read]);

	const place = read ?? header;

	useEffect(() => {
		if (isPlaceholder) return;

		const fresh = serverGroups.filter((g) => g.kind === 'OTHER_BATCH' && g.batch);

		if (fresh.length === 0) return;

		setRemembered((prev) => ({ ...prev, ...Object.fromEntries(fresh.map((g) => [g.batch!.id, g])) }));
	}, [serverGroups, isPlaceholder]);

	const groups = useMemo(() => {
		const keys = new Set(serverGroups.map((g) => g.key));
		const kept = Object.values(remembered).filter(
			(g) => !keys.has(g.key) && (isPlaceholder || includedIds.includes(g.batch!.id))
		);
		return [...kept, ...serverGroups];
	}, [serverGroups, remembered, includedIds, isPlaceholder]);

	const decisions = usePlaceDecisions(groups);

	const onAnswerRef = useRef(onAnswer);
	onAnswerRef.current = onAnswer;
	useEffect(() => {
		onAnswerRef.current?.();
	}, [decisions.drafts]);

	useEffect(() => {
		const next = groups
			.filter((g) => g.kind === 'OTHER_BATCH' && g.batch && decisions.drafts[g.key]?.action === 'INCLUDE')
			.map((g) => g.batch!.id)
			.sort((a, b) => a - b);
		setIncludedIds((prev) => (prev.length === next.length && prev.every((id, i) => id === next[i]) ? prev : next));
	}, [groups, decisions.drafts]);

	/** As PlaceReviewPanel draws it. */
	const shownReview = useMemo<ServiceStartReview | undefined>(
		() =>
			place || groups.length > 0
				? {
						place: { paddock: place?.paddock?.name ? { id: place.paddock.id, name: place.paddock.name } : null, groups },
						can_start: true,
						blockers: []
					}
				: undefined,
		[place, groups]
	);

	const { data: paddocks } = usePaddocks(true);
	const summary = useMemo(
		() =>
			groups.length === 0
				? []
				: placeSummaryLines({
						place: { mode: 'PADDOCK', paddockId: place?.paddock.id ?? null },
						paddockName: place?.paddock.name ?? null,
						groups,
						drafts: decisions.drafts,
						paddockNameOf: (id) => paddocks?.find((p) => p.id === id)?.name ?? null
					}).slice(1),
		[groups, place, decisions.drafts, paddocks]
	);

	/** Checked on the confirm click: the first thing still missing, or null. */
	const validate = (): string | null => {
		if (query.isLoading || query.isFetching) return 'Esperá a que termine la revisión del lugar.';

		return Object.values(decisions.check())[0] ?? null;
	};

	const payload = (): MovePlaceDecision[] => decisions.payload();

	return {
		order: place?.order ?? null,
		hasQuestions: groups.length > 0,
		shownReview,
		isLoading: query.isLoading,
		stale: isPlaceholder || query.isFetching,
		decisions,
		summary,
		validate,
		payload
	};
}

export type MovePlaceStep = ReturnType<typeof useMovePlaceStep>;
