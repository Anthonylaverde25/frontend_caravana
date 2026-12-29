import { useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import type { StandingBreedingStep } from '@/core/batches/domain/breedingStep';
import { useStandingBreedingSteps } from '@/features/batches/hooks/useBreedingStep';
import VoidBreedingStepDialog from '@/ui/herd/components/breeding-step/VoidBreedingStepDialog';
import { standingStepLabel } from '@/ui/herd/components/breeding-step/standingStepLabel';

/** The steps to Cría or Recría answered at the start or at the closing of the order, each with its undo. */
export default function ServiceOrderBreedingSteps({ orderId }: { orderId: number }) {
	const { data: steps = [] } = useStandingBreedingSteps({
		service_order_id: orderId
	});
	const [undoing, setUndoing] = useState<StandingBreedingStep | null>(null);

	if (steps.length === 0 && !undoing) return null;

	return (
		<Box sx={{ mb: 2.5 }}>
			<Typography
				variant="overline"
				sx={{ color: 'text.secondary', fontWeight: 600 }}
			>
				Cambio de actividad
			</Typography>
			{steps.map((step) => (
				<Stack
					key={step.id}
					direction="row"
					spacing={1}
					alignItems="center"
					justifyContent="space-between"
				>
					<Typography variant="body2">{standingStepLabel(step)}</Typography>
					<Button
						size="small"
						onClick={() => setUndoing(step)}
						sx={{ textTransform: 'none', fontWeight: 600, flexShrink: 0 }}
					>
						Deshacer
					</Button>
				</Stack>
			))}
			{undoing && (
				<VoidBreedingStepDialog
					steps={[undoing]}
					onClose={() => setUndoing(null)}
				/>
			)}
		</Box>
	);
}
