import { useState } from 'react';
import type { PaddockMove } from '@/core/paddocks/domain/entities/PaddockMove';
import type { MovePlaceTarget } from '@/features/paddocks/hooks/useMovePlaceReview';
import { useMovePlaceStep } from './useMovePlaceStep';
import { sameDaySplitAsked } from './SameDaySplitQuestion';
import { useLoneBullsFollowUp } from './useLoneBullsFollowUp';

interface GroupMoveReviewOptions {
	target: MovePlaceTarget;
	date: string;
	/** False while the dialog has no target to review. */
	enabled: boolean;
	/** Called when an answer changes: what was missing may no longer be. */
	onAnswer: () => void;
}

/**
 * The review step of several batches that go together to one paddock (a rotation, or loose batches
 * brought in): what the move does and the answers the bulls in it ask for.
 */
export function useGroupMoveReview({ target, date, enabled, onAnswer }: GroupMoveReviewOptions) {
	const [preview, setPreview] = useState<PaddockMove[] | null>(null);
	// P22: null until the user changes the default answer for the bulls of a served batch.
	const [bullsGo, setBullsGo] = useState<boolean | null>(null);
	// A juntada in the target paddock: the service the batches without bulls join.
	const [joinOrderId, setJoinOrderId] = useState<number | null>(null);
	// Two services splitting up: the bulls that go, when not each order its own.
	const [bullIdsGoing, setBullIdsGoing] = useState<number[] | null>(null);
	// A juntada splitting up the day it began: whether they were together at all.
	const [sameDayTogether, setSameDayTogether] = useState<boolean | null>(null);
	const lone = useLoneBullsFollowUp();

	const bullsStay = bullsGo === null ? undefined : !bullsGo;
	const place = useMovePlaceStep({
		target,
		date,
		bullsStay,
		joinOrderId,
		enabled: enabled && preview !== null,
		onAnswer
	});

	const reset = () => {
		setPreview(null);
		setBullsGo(null);
		setJoinOrderId(null);
		setBullIdsGoing(null);
		setSameDayTogether(null);
		lone.reset();
	};

	/** Checked on the confirm click: the first thing still missing, or null. */
	const validate = (): string | null => {
		if (preview?.some((m) => m.joinChoice) && joinOrderId === null) return 'Elegí qué servicio los lleva al tacto.';
		const goes = bullsGo ?? (preview ?? []).filter((m) => m.service).every((m) => m.service!.bullsGoByDefault);
		if (preview && sameDaySplitAsked(preview, goes) && sameDayTogether === null) {
			return 'Contá si llegaron a estar juntos los dos servicios.';
		}
		return lone.missing(preview) ?? place.validate();
	};

	const answers = () => ({
		bullsStay,
		placeDecisions: place.payload(),
		join: { joinOrderId, bullIdsGoing: bullIdsGoing ?? undefined, sameDayTogether }
	});

	return {
		preview,
		setPreview,
		bullsGo,
		setBullsGo: (go: boolean) => {
			setBullsGo(go);
			// Who meets the bulls changes with this answer.
			onAnswer();
		},
		joinOrderId,
		setJoinOrderId: (id: number) => {
			setJoinOrderId(id);
			onAnswer();
		},
		bullIdsGoing,
		setBullIdsGoing,
		sameDayTogether,
		setSameDayTogether: (answer: boolean) => {
			setSameDayTogether(answer);
			onAnswer();
		},
		place,
		lone,
		setLoneAnswer: (answer: boolean) => {
			lone.setAnswer(answer);
			onAnswer();
		},
		reset,
		validate,
		answers
	};
}

export type GroupMoveReview = ReturnType<typeof useGroupMoveReview>;
