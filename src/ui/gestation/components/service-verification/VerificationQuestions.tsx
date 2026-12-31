import { Alert, Stack, Typography } from '@mui/material';
import type { PlaceReading } from '@/features/gestation/hooks/useServiceStartReview';
import type { PlaceDecisions } from '../service-place/usePlaceDecisions';
import { pregnantWithBulls } from '@/core/service-orders/domain/rules/servicePlace';
import PregnantWithBullsNotice from '../service-place/PregnantWithBullsNotice';
import VerificationQuestion from './VerificationQuestion';

interface VerificationQuestionsProps {
	reading: PlaceReading | null;
	placePaddockId: number | null;
	decisions: PlaceDecisions;
	disabled?: boolean;
}

/** What stops the bulls, then one question per batch or group of animals, then who takes no part. */
export default function VerificationQuestions({
	reading,
	placePaddockId,
	decisions,
	disabled
}: VerificationQuestionsProps) {
	if (!reading) return null;

	const placeBatchIds = reading.groups.map((g) => g.batch?.id).filter((id): id is number => id != null);

	const servedBatchIds = reading.groups
		.filter((g) => g.kind === 'SERVED')
		.map((g) => g.batch?.id)
		.filter((id): id is number => id != null);

	const pregnant = pregnantWithBulls(reading);

	return (
		<Stack spacing={1.5}>
			{reading.groups
				.filter((g) => g.severity === 'BLOCK')
				.map((g) => (
					<Alert
						key={g.key}
						severity="error"
						sx={{ fontSize: 'support', py: 0.5 }}
					>
						{g.message}
					</Alert>
				))}
			{reading.groups
				.filter((g) => g.severity === 'DECIDE')
				.map((g) => (
					<VerificationQuestion
						key={g.key}
						group={g}
						draft={decisions.drafts[g.key]}
						onChange={(patch) => decisions.update(g.key, patch)}
						placePaddockId={placePaddockId}
						placeBatchIds={placeBatchIds}
						servedBatchIds={servedBatchIds}
						error={decisions.errors[g.key]}
						disabled={disabled}
					/>
				))}
			<PregnantWithBullsNotice reading={reading} />
			{reading.notices.filter((line) => !pregnant.includes(line)).map((line) => (
				<Typography
					key={line}
					sx={{ fontSize: 'support', color: 'text.secondary' }}
				>
					{line}
				</Typography>
			))}
		</Stack>
	);
}
