import { Alert } from '@mui/material';
import PlaceBullRatioNote from '@/ui/gestation/components/service-place/PlaceBullRatioNote';
import PlaceSummaryNote from '@/ui/gestation/components/service-place/PlaceSummaryNote';
import type { ServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';

interface ReleaseBullsStatusProps {
	/** The first thing still to load, or null when the review of the place can be read. */
	missing: string | null;
	place: ServicePlaceStep;
}

/**
 * The foot of the left column: what is still missing or, once there are batches and bulls, the
 * ratio of the service and what will happen in the paddock with the answers given.
 */
export default function ReleaseBullsStatus({ missing, place }: ReleaseBullsStatusProps) {
	if (missing) {
		return (
			<Alert
				severity="info"
				sx={{ borderRadius: '6px' }}
			>
				{missing}
			</Alert>
		);
	}

	return (
		<>
			<PlaceBullRatioNote exposure={place.exposure} />
			{!place.review.isLoading && (
				<PlaceSummaryNote
					lines={place.summary.lines}
					stale={place.summary.stale}
				/>
			)}
		</>
	);
}
