import { Alert, Box, CircularProgress, Stack, Typography } from '@mui/material';
import type { ServiceStartReview } from '@/features/gestation/hooks/useServiceStartReview';
import PlaceGroupDecision from './PlaceGroupDecision';
import type { PlaceDecisions } from './usePlaceDecisions';

interface PlaceReviewPanelProps {
	review: ServiceStartReview | undefined;
	isLoading: boolean;
	decisions: PlaceDecisions;
}

/**
 * «Revisión del lugar» (P12): what stands where the bulls go out. What stops the start first, then
 * one block per group to decide, then what is only shown (pregnant cows, calves at foot).
 */
export default function PlaceReviewPanel({ review, isLoading, decisions }: PlaceReviewPanelProps) {
	if (isLoading) {
		return (
			<Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
				<CircularProgress size={24} />
			</Box>
		);
	}

	const place = review?.place;

	if (!place) return null;

	const blocks = place.groups.filter((g) => g.severity === 'BLOCK');
	const decide = place.groups.filter((g) => g.severity === 'DECIDE');
	const info = place.groups.filter((g) => g.severity === 'INFO');
	const placeBatchIds = place.groups.map((g) => g.batch?.id).filter((id): id is number => id != null);

	return (
		<Stack spacing={1.5}>
			<Typography
				variant="subtitle2"
				sx={{ fontWeight: 700 }}
			>
				Revisión del lugar{place.paddock ? ` · ${place.paddock.name}` : ' · lugar sin registrar'}
			</Typography>

			{blocks.map((g) => (
				<Alert
					key={g.key}
					severity="error"
					sx={{ fontSize: '0.8rem', py: 0.5 }}
				>
					{g.message}
				</Alert>
			))}

			{decide.map((g) => (
				<PlaceGroupDecision
					key={g.key}
					group={g}
					draft={decisions.drafts[g.key]}
					onChange={(patch) => decisions.update(g.key, patch)}
					placePaddockId={place.paddock?.id ?? null}
					placeBatchIds={placeBatchIds}
					error={decisions.errors[g.key]}
				/>
			))}

			{info.length > 0 && (
				<Stack spacing={0.5}>
					{info.map((g) => (
						<Typography
							key={g.key}
							variant="body2"
							sx={{ color: 'text.secondary' }}
						>
							{g.message}
						</Typography>
					))}
				</Stack>
			)}

			{blocks.length === 0 && decide.length === 0 && (
				<Alert
					severity="success"
					sx={{ fontSize: '0.8rem', py: 0.5 }}
				>
					No hay nada más en el lugar: el servicio puede iniciar.
				</Alert>
			)}
		</Stack>
	);
}
