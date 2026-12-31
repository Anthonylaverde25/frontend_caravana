import { createPortal } from 'react-dom';
import { Box, Stack, Typography } from '@mui/material';
import type { ServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import { BullRatioNote } from '@/ui/gestation/components/service-verification/VerificationOutcome';
import VerificationQuestions from '@/ui/gestation/components/service-verification/VerificationQuestions';
import { Consequence } from '@/ui/weaning-orders/components/confirm/WeaningOrderConfirmSummary';

interface LotQuestionsPortalProps {
	/** Where the confirmation draws the questions; null while it is closed. */
	slot: HTMLElement | null;
	/** Its «Qué va a pasar», where what the answers change is added. */
	outcomeSlot: HTMLElement | null;
	step: ServicePlaceStep;
	/** Several batches on the sheet: the questions say which one they are about. */
	batchName: string | null;
}

/** The questions of one batch, and what will happen with the answers, drawn in the confirmation. */
export default function LotQuestionsPortal({ slot, outcomeSlot, step, batchName }: LotQuestionsPortalProps) {
	const { reading, stale } = step;

	if (!slot || !reading) return null;

	const hasRatio = reading.exposure.bulls > 0 && reading.exposure.females > 0;
	const asksSomething = hasRatio || reading.notices.length > 0 || reading.groups.some((g) => g.severity !== 'INFO');

	return (
		<>
			{asksSomething &&
				createPortal(
					<Stack spacing={1.5}>
						{batchName && (
							<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>
								{`${batchName}${reading.paddock ? ` · ${reading.paddock.name}` : ''}`}
							</Typography>
						)}
						<VerificationQuestions
							reading={reading}
							placePaddockId={reading.paddock?.id ?? null}
							decisions={step.decisions}
						/>
						<BullRatioNote
							exposure={reading.exposure}
							stale={stale}
						/>
					</Stack>,
					slot
				)}
			{outcomeSlot &&
				createPortal(
					[...new Set(reading.outcome)].map((line) => (
						<Box
							key={line}
							sx={{ opacity: stale ? 0.6 : 1 }}
						>
							<Consequence icon="heroicons-outline:arrow-right">
								{batchName && !line.includes(batchName) ? `${batchName}: ${line}` : line}
							</Consequence>
						</Box>
					)),
					outcomeSlot
				)}
		</>
	);
}
