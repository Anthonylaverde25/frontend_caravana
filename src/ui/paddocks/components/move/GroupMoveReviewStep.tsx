import { Stack } from '@mui/material';
import BullsGoWithBatchField from './BullsGoWithBatchField';
import JoinServiceChoiceField from './JoinServiceChoiceField';
import MovePlaceReviewSection from './MovePlaceReviewSection';
import MovePreviewSummary from './MovePreviewSummary';
import LoneBullsProposalField from './LoneBullsProposalField';
import SplitBullsField from './SplitBullsField';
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
				value={review.joinOrderId}
				onChange={review.setJoinOrderId}
			/>
			<BullsGoWithBatchField
				moves={preview}
				value={review.bullsGo}
				onChange={review.setBullsGo}
			/>
			<SplitBullsField
				moves={preview}
				bullsGo={
					review.bullsGo ?? preview.filter((m) => m.service).every((m) => m.service!.bullsGoByDefault)
				}
				value={review.bullIdsGoing}
				onChange={review.setBullIdsGoing}
				together={review.sameDayTogether}
				onTogetherChange={review.setSameDayTogether}
			/>
			<LoneBullsProposalField
				moves={preview}
				value={review.lone.answer}
				onChange={review.setLoneAnswer}
			/>
			<MovePlaceReviewSection step={review.place} />
		</Stack>
	);
}
