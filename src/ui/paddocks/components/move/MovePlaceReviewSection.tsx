import { Box, CircularProgress, Stack, Typography } from '@mui/material';
import VerificationOutcome from '@/ui/gestation/components/service-verification/VerificationOutcome';
import VerificationQuestions from '@/ui/gestation/components/service-verification/VerificationQuestions';
import ServiceOrderCodeLink from '@/ui/gestation/components/service-order-drawer/ServiceOrderCodeLink';
import type { MovePlaceStep } from './useMovePlaceStep';

/**
 * The questions of a move: shown only when it leaves bulls and females of another batch together.
 * The review of the move is already the verification, so they go here and not in another window.
 */
export default function MovePlaceReviewSection({ step }: { step: MovePlaceStep }) {
	if (step.isLoading) {
		return (
			<Box sx={{ py: 1, display: 'flex', justifyContent: 'center' }}>
				<CircularProgress size={20} />
			</Box>
		);
	}

	if (!step.hasQuestions || !step.reading) return null;

	return (
		<Stack spacing={1.5}>
			<Typography sx={{ fontSize: '0.875rem' }}>
				{'Quedan con los toros de '}
				<ServiceOrderCodeLink
					orderId={step.reading.order.id}
					code={step.reading.order.code}
				/>
				{'. ¿Qué hacemos?'}
			</Typography>
			<VerificationQuestions
				reading={step.reading}
				placePaddockId={step.reading.paddock.id}
				decisions={step.decisions}
			/>
			<VerificationOutcome
				reading={step.reading}
				stale={step.stale}
				hideRatio
			/>
		</Stack>
	);
}
