import { Divider, Stack } from '@mui/material';
import PlaceBullRatioNote from './PlaceBullRatioNote';
import PlaceReviewPanel from './PlaceReviewPanel';
import PlaceSummaryNote from './PlaceSummaryNote';
import ServicePlaceChoiceField from './ServicePlaceChoiceField';
import type { ServicePlaceStep } from './useServicePlaceStep';

/** «¿Dónde se hace el servicio?» and «Revisión del lugar», one under the other: changing the place reads it again. */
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
				<>
					<ServicePlaceChoiceField
						value={step.place}
						onChange={step.choose}
						currentPaddockName={step.currentPaddockName}
						error={step.placeError}
					/>
					<Divider />
				</>
			)}
			<PlaceReviewPanel
				review={step.shownReview}
				isLoading={step.review.isLoading}
				decisions={step.decisions}
			/>
			<PlaceBullRatioNote exposure={step.exposure} />
			{!step.review.isLoading && (
				<PlaceSummaryNote
					lines={step.summary.lines}
					stale={step.summary.stale}
				/>
			)}
		</Stack>
	);
}
