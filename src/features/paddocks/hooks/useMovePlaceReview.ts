import { keepPreviousData, useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { PlaceGroup } from '@/features/gestation/hooks/useServiceStartReview';

/** Who meets the bulls in a move's target paddock and what must be answered for each. */
export interface MovePlaceReview {
	order: { id: number; code: string };
	paddock: { id: number; name: string | null };
	groups: PlaceGroup[];
}

/** A single batch's move, a rotation of a paddock's batches, or loose batches brought into a paddock. */
export type MovePlaceTarget =
	| { kind: 'move'; batchId: number; paddockId: number | null }
	| { kind: 'rotation'; fromPaddockId: number; toPaddockId: number; batchIds: number[] }
	| { kind: 'bring'; toPaddockId: number; batchIds: number[] };

function previewUrl(target: MovePlaceTarget): string {
	if (target.kind === 'move') return `/batches/${target.batchId}/paddock-move/preview`;

	return target.kind === 'rotation'
		? `/paddocks/${target.fromPaddockId}/rotate/preview`
		: `/paddocks/${target.toPaddockId}/bring/preview`;
}

function previewBody(target: MovePlaceTarget): Record<string, unknown> {
	if (target.kind === 'move') return { paddock_id: target.paddockId };

	return target.kind === 'rotation'
		? { to_paddock_id: target.toPaddockId, batch_ids: target.batchIds }
		: { batch_ids: target.batchIds };
}

interface MovePlaceReviewParams {
	target: MovePlaceTarget;
	date: string;
	/** undefined: the bulls follow their default (they go when every served batch moves). */
	bullsStay?: boolean;
	/** Batches already added in the review: their own unfit females are asked about. */
	includedBatchIds: number[];
	/** Two services in the target paddock (a juntada): the one a batch without bulls joins. */
	joinOrderId?: number | null;
	enabled: boolean;
}

/**
 * The place review of a move (follow-up of P12), read from the move's preview: read again when the
 * answer about the bulls or the batches added change. Null when the move brings nobody to the bulls.
 */
export function useMovePlaceReview({ target, date, bullsStay, includedBatchIds, joinOrderId, enabled }: MovePlaceReviewParams) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: ['paddocks', 'move-place-review', activeCompanyId, target, date, bullsStay, includedBatchIds, joinOrderId],
		queryFn: async () => {
			const common = {
				date,
				...(bullsStay === undefined ? {} : { bulls_stay: bullsStay }),
				...(includedBatchIds.length > 0 ? { include_batch_ids: includedBatchIds } : {}),
				...(joinOrderId ? { join_order_id: joinOrderId } : {})
			};
			const response = await axiosInstance.post(previewUrl(target), { ...previewBody(target), ...common });
			return (response.data?.place_review ?? null) as MovePlaceReview | null;
		},
		// Who stands in the paddock changes outside this screen: read it fresh on every open.
		staleTime: 0,
		placeholderData: keepPreviousData,
		enabled: enabled && activeCompanyId != null && !!date
	});
}
