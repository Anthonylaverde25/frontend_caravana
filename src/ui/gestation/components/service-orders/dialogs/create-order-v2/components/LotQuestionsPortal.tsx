import { createPortal } from 'react-dom';
import { Stack, Typography } from '@mui/material';
import type { ServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import VerificationOutcome from '@/ui/gestation/components/service-verification/VerificationOutcome';
import VerificationQuestions from '@/ui/gestation/components/service-verification/VerificationQuestions';

interface LotQuestionsPortalProps {
	/** Where the confirmation draws the questions; null while it is closed. */
	slot: HTMLElement | null;
	step: ServicePlaceStep;
	/** Several batches on the sheet: the questions say which one they are about. */
	batchName: string | null;
}

/** The questions of one batch and what will happen with the answers, drawn in the confirmation. */
export default function LotQuestionsPortal({ slot, step, batchName }: LotQuestionsPortalProps) {
	if (!slot || !step.reading) return null;

	return createPortal(
		<Stack spacing={1.5}>
			{batchName && (
				<Typography sx={{ fontSize: '0.875rem', fontWeight: 700 }}>
					{`${batchName}${step.reading.paddock ? ` · ${step.reading.paddock.name}` : ''}`}
				</Typography>
			)}
			<VerificationQuestions
				reading={step.reading}
				placePaddockId={step.reading.paddock?.id ?? null}
				decisions={step.decisions}
			/>
			<VerificationOutcome
				reading={step.reading}
				stale={step.stale}
			/>
		</Stack>,
		slot
	);
}
