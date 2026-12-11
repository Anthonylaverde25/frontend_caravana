import { Stack, Typography } from '@mui/material';
import PlaceReviewPanel from '@/ui/gestation/components/service-place/PlaceReviewPanel';
import PlaceSummaryNote from '@/ui/gestation/components/service-place/PlaceSummaryNote';
import type { MovePlaceStep } from './useMovePlaceStep';

/**
 * The place review of a move: shown only when the move brings bulls and females of another batch
 * together. The same blocks as «Iniciar servicio», then what will happen with the answers given.
 */
export default function MovePlaceReviewSection({ step }: { step: MovePlaceStep }) {
	if (!step.hasQuestions && !step.isLoading) return null;

	return (
		<Stack spacing={1.5}>
			{step.order && (
				<Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>
					{`Con este movimiento, animales de otro lote quedan con los toros de ${step.order.code}: decidí qué pasa con ellos antes de confirmar.`}
				</Typography>
			)}
			<PlaceReviewPanel
				review={step.shownReview}
				isLoading={step.isLoading}
				decisions={step.decisions}
			/>
			<PlaceSummaryNote
				lines={step.summary}
				stale={step.stale}
				title="Qué va a pasar con los toros"
			/>
		</Stack>
	);
}
