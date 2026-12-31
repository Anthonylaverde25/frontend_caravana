import { Alert, Box, CircularProgress, Stack } from '@mui/material';
import PregnantWithBullsNotice from './PregnantWithBullsNotice';
import ServicePlaceChoiceField from './ServicePlaceChoiceField';
import type { ServicePlaceStep } from './useServicePlaceStep';

/**
 * «¿Dónde se hace el servicio?» and what there would stop it. The other batches of the place are
 * asked about in the verification window, on the start click.
 */
export default function ServicePlaceSection({
	step,
	hideChoice = false
}: {
	step: ServicePlaceStep;
	hideChoice?: boolean;
}) {
	return (
		<Stack spacing={2}>
			{/* A planned order that changed paddock answers the place in its differences. */}
			{!hideChoice && (
				<ServicePlaceChoiceField
					value={step.place}
					onChange={step.choose}
					currentPaddockName={step.currentPaddockName}
					error={step.placeError}
				/>
			)}
			{step.review.isLoading && (
				<Box sx={{ py: 1, display: 'flex', justifyContent: 'center' }}>
					<CircularProgress size={20} />
				</Box>
			)}
			{step.blocks.map((g) => (
				<Alert
					key={g.key}
					severity="error"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					{g.message}
				</Alert>
			))}
			<PregnantWithBullsNotice reading={step.reading} />
			{step.blocks.length === 0 && step.questions.length > 0 && (
				<Alert
					severity="info"
					sx={{ fontSize: 'support', py: 0.5 }}
				>
					Al iniciar te preguntamos por los otros animales que quedarían con los toros.
				</Alert>
			)}
		</Stack>
	);
}
