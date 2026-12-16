import { Alert, Box, Paper, Typography } from '@mui/material';
import PostpartumRestNotice from '@/ui/gestation/components/postpartum-rest/PostpartumRestNotice';
import PlaceReviewPanel from '@/ui/gestation/components/service-place/PlaceReviewPanel';
import type { ServicePlaceStep } from '@/ui/gestation/components/service-place/useServicePlaceStep';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import type { useReleaseBullsRest } from './useReleaseBullsRest';

interface ReleaseBullsReviewPanelProps {
	hasBulls: boolean;
	place: ServicePlaceStep;
	rest: ReturnType<typeof useReleaseBullsRest>;
}

/**
 * "5. Revisión" of «Soltar toros»: who else stands in the paddock and who calved too recently. The
 * two stand side by side when they fit.
 */
export default function ReleaseBullsReviewPanel({ hasBulls, place, rest }: ReleaseBullsReviewPanelProps) {
	return (
		<Paper
			variant="outlined"
			sx={{ p: 2, borderRadius: '8px' }}
		>
			<Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>5. Revisión</Typography>
			<Box
				sx={{
					display: 'grid',
					gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))',
					gap: 2,
					alignItems: 'start'
				}}
			>
				{hasBulls ? (
					<PlaceReviewPanel
						review={place.shownReview}
						isLoading={place.review.isLoading}
						decisions={place.decisions}
					/>
				) : (
					<Alert
						severity="info"
						sx={{ fontSize: '0.8rem', py: 0.5, borderRadius: '6px' }}
					>
						Al elegir un toro se revisa qué más hay en el potrero.
					</Alert>
				)}
				{rest.taken.length > 0 && (
					<PostpartumRestNotice
						females={rest.taken}
						restDays={rest.restDays}
						accepted={rest.accepted}
						onAcceptedChange={rest.setAccepted}
					/>
				)}
			</Box>
		</Paper>
	);
}
