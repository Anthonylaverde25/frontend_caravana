import { Stack } from '@mui/material';
import ArrivingBullsQuestion from './bulls/ArrivingBullsQuestion';
import BullsOnMoveSection from './bulls/BullsOnMoveSection';
import JoinServiceChoiceField from './JoinServiceChoiceField';
import MovePlaceReviewSection from './MovePlaceReviewSection';
import MovePreviewSummary from './MovePreviewSummary';
import LoneBullsProposalField from './LoneBullsProposalField';
import type { GroupMoveReview } from './useGroupMoveReview';

/** What the move of several batches will do, with the questions its bulls ask. */
export default function GroupMoveReviewStep({ review }: { review: GroupMoveReview }) {
	const { preview } = review;

	if (!preview) return null;

	return (
		<Stack spacing={2}>
			<MovePreviewSummary moves={preview} />
			<JoinServiceChoiceField
				moves={preview}
				value={review.bulls.answers.joinOrderId}
				onChange={review.bulls.setJoinOrderId}
			/>
			<BullsOnMoveSection
				moves={preview}
				bulls={review.place.bulls}
				state={review.bulls}
			/>
			<LoneBullsProposalField
				moves={preview}
				value={review.lone.answer}
				onChange={review.setLoneAnswer}
			/>
			{review.place.arriving?.questions.map((question) => (
				<ArrivingBullsQuestion
					key={question.batchId}
					question={question}
					state={review.bulls}
				/>
			))}
			<MovePlaceReviewSection step={review.place} />
		</Stack>
	);
}
