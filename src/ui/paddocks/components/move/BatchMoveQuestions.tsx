import ArrivingBullsQuestion from './bulls/ArrivingBullsQuestion';
import BullsOnMoveSection from './bulls/BullsOnMoveSection';
import JoinServiceChoiceField from './JoinServiceChoiceField';
import LoneBullsProposalField from './LoneBullsProposalField';
import MovePlaceReviewSection from './MovePlaceReviewSection';
import type { BatchMove } from './useBatchMove';

/** What the move of a batch asks about bulls and services; nothing when it touches none. */
export default function BatchMoveQuestions({ move }: { move: BatchMove }) {
	if (!move.preview) return null;

	const moves = [move.preview];

	return (
		<>
			<JoinServiceChoiceField
				moves={moves}
				value={move.bulls.answers.joinOrderId}
				onChange={move.bulls.setJoinOrderId}
			/>
			<BullsOnMoveSection
				moves={moves}
				bulls={move.place.bulls}
				state={move.bulls}
			/>
			<LoneBullsProposalField
				moves={moves}
				value={move.lone.answer}
				onChange={(answer) => move.lone.setAnswer(answer)}
			/>
			{move.place.arriving?.questions.map((question) => (
				<ArrivingBullsQuestion
					key={question.batchId}
					question={question}
					state={move.bulls}
				/>
			))}
			<MovePlaceReviewSection step={move.place} />
		</>
	);
}
