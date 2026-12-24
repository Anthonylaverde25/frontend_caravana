import { Alert } from '@mui/material';
import type { ServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import { BullRatioNote } from '@/ui/gestation/components/service-verification/VerificationOutcome';

interface ReleaseBullsStatusProps {
	/** The first thing still to load, or null when the review of the place can be read. */
	missing: string | null;
	place: ServicePlaceStep;
}

const note = { borderRadius: '6px', fontSize: 'support', py: 0.5 } as const;

/**
 * The foot of the left column: what is still missing or, once there are batches and bulls, what
 * stops them from going out and the ratio of the service.
 */
export default function ReleaseBullsStatus({ missing, place }: ReleaseBullsStatusProps) {
	if (missing) {
		return (
			<Alert
				severity="info"
				sx={note}
			>
				{missing}
			</Alert>
		);
	}

	return (
		<>
			{place.blocks.map((g) => (
				<Alert
					key={g.key}
					severity="error"
					sx={note}
				>
					{g.message}
				</Alert>
			))}
			{place.reading && (
				<BullRatioNote
					exposure={place.reading.exposure}
					stale={place.stale}
				/>
			)}
		</>
	);
}
