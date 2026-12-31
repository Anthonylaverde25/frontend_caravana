import { Alert, Box, CircularProgress, Stack, Typography } from '@mui/material';
import PregnantWithBullsNotice from '@/ui/gestation/components/service-place/PregnantWithBullsNotice';
import OutcomeBox from '@/ui/gestation/components/service-verification/OutcomeBox';
import VerificationQuestions from '@/ui/gestation/components/service-verification/VerificationQuestions';
import ServiceOrderCodeLink from '@/ui/gestation/components/service-order-drawer/ServiceOrderCodeLink';
import type { MovePlaceStep } from './useMovePlaceStep';

/**
 * The questions of a move when it leaves bulls and females together, and «Qué va a pasar» with all
 * of it. The review of the move is already the verification, so they go here and not in another window.
 */
export default function MovePlaceReviewSection({ step }: { step: MovePlaceStep }) {
	if (step.isLoading) {
		return (
			<Box sx={{ py: 1, display: 'flex', justifyContent: 'center' }}>
				<CircularProgress size={20} />
			</Box>
		);
	}

	const { bulls } = step;
	const reading = step.hasQuestions ? step.reading : null;

	return (
		<Stack spacing={1.5}>
			{reading?.order && !bulls?.starts.length && (
				<Typography sx={{ fontSize: 'data' }}>
					{'Quedan con los toros de '}
					<ServiceOrderCodeLink
						orderId={reading.order.id}
						code={reading.order.code}
					/>
					{'. ¿Qué hacemos?'}
				</Typography>
			)}
			{!reading && <PregnantWithBullsNotice reading={step.reading} />}
			{step.crossing && (
				<Alert
					severity="warning"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					{step.crossing}
				</Alert>
			)}
			<VerificationQuestions
				reading={reading}
				placePaddockId={reading?.paddock?.id ?? null}
				decisions={step.decisions}
			/>
			<OutcomeBox
				lines={[...(bulls?.outcome ?? []), ...(step.arriving?.outcome ?? []), ...(reading?.outcome ?? [])]}
				stale={step.stale}
			/>
		</Stack>
	);
}
