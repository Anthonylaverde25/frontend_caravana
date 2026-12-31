import { Alert } from '@mui/material';
import PregnantWithBullsNotice from '@/ui/gestation/components/service-place/PregnantWithBullsNotice';
import type { ServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import { BullRatioNote } from '@/ui/gestation/components/service-verification/VerificationOutcome';

interface ReleaseBullsStatusProps {
	/** The first thing still to load, or null when the review of the place can be read. */
	missing: string | null;
	place: ServicePlaceStep;
	/** The bulls and the females chosen in this sheet, as its rows tell them. */
	chosen: { bulls: number; females: number };
}

const note = { borderRadius: '6px', fontSize: 'support', py: 0.5 } as const;

/**
 * The foot of the left column: what is still missing or, once there are batches and bulls, what
 * stops them from going out and the ratio of what is chosen here. What the answers of the
 * verification add (another batch that enters, females left with the bulls) is told there.
 */
export default function ReleaseBullsStatus({ missing, place, chosen }: ReleaseBullsStatusProps) {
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
			<PregnantWithBullsNotice reading={place.reading} />
			<BullRatioNote exposure={chosen} />
		</>
	);
}
