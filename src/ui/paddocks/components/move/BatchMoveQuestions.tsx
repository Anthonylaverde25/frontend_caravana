import BullsGoWithBatchField from './BullsGoWithBatchField';
import JoinServiceChoiceField from './JoinServiceChoiceField';
import LoneBullsProposalField from './LoneBullsProposalField';
import MovePlaceReviewSection from './MovePlaceReviewSection';
import SplitBullsField from './SplitBullsField';
import type { BatchMove } from './useBatchMove';

/** What the move of a batch asks about bulls and services; nothing when it touches none. */
export default function BatchMoveQuestions({ move }: { move: BatchMove }) {
	if (!move.preview) return null;

	const moves = [move.preview];

	return (
		<>
			<JoinServiceChoiceField
				moves={moves}
				value={move.joinOrderId}
				onChange={move.setJoinOrderId}
			/>
			<BullsGoWithBatchField
				moves={moves}
				value={move.bullsGo}
				onChange={move.setBullsGo}
			/>
			<SplitBullsField
				moves={moves}
				bullsGo={move.effectiveBullsGo}
				value={move.bullIdsGoing}
				onChange={move.setBullIdsGoing}
				together={move.sameDayTogether}
				onTogetherChange={move.setSameDayTogether}
			/>
			<LoneBullsProposalField
				moves={moves}
				value={move.lone.answer}
				onChange={(answer) => move.lone.setAnswer(answer)}
			/>
			<MovePlaceReviewSection step={move.place} />
		</>
	);
}
