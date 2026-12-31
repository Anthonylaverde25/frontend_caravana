import { keepPreviousData, useQuery } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';
import { useCompany } from '@/contexts/CompanyContext';
import type { MoveAnswers } from '@/core/paddocks/domain/entities/BullsOnMove';
import { BullsOnMoveMapper } from '@/core/paddocks/infrastructure/mappers/BullsOnMoveMapper';
import type { PlaceDecisionPayload, PlaceReading } from '@/features/gestation/hooks/useServiceStartReview';

/** Who meets the bulls in a move's target paddock and what must be answered for each. */
export interface MovePlaceReview extends PlaceReading {
	/** null: a service without a plan starts with the move. */
	order: { id: number; code: string } | null;
	paddock: { id: number; name: string | null } | null;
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
	/** What was said about the bulls: it decides who meets whom. */
	answers: MoveAnswers;
	/** The answers given so far: one may open another question. */
	decisions: PlaceDecisionPayload[];
	enabled: boolean;
}

/**
 * The questions of a move, read from its preview again whenever an answer changes: which bulls go
 * (null: none are with the batches) and who meets them (null: nobody). `crossing` warns of entire
 * males of no order that would be left with females: nothing is asked and the move can go on. With a
 * service there, `arriving` asks what they do in it.
 */
export function useMovePlaceReview({
	target,
	date,
	answers,
	decisions,
	enabled
}: MovePlaceReviewParams) {
	const { activeCompanyId } = useCompany();

	return useQuery({
		queryKey: ['paddocks', 'move-place-review', activeCompanyId, target, date, answers, decisions],
		queryFn: async () => {
			const common = {
				date,
				...(decisions.length > 0 ? { place_decisions: decisions } : {}),
				...BullsOnMoveMapper.toApi(answers)
			};
			const response = await axiosInstance.post(previewUrl(target), { ...previewBody(target), ...common });
			return {
				place: (response.data?.place_review ?? null) as MovePlaceReview | null,
				bulls: BullsOnMoveMapper.fromApi(response.data?.bulls_on_move),
				arriving: BullsOnMoveMapper.arrivingFromApi(response.data?.arriving_bulls),
				crossing: (response.data?.crossing_notice ?? null) as string | null
			};
		},
		// Who stands in the paddock changes outside this screen: read it fresh on every open.
		staleTime: 0,
		placeholderData: keepPreviousData,
		enabled: enabled && activeCompanyId != null && !!date
	});
}
