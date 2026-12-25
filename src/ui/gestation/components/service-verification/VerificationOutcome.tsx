import { Alert, Box, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { assessBullRatio } from '@/core/caravans/domain/rules/assessBullRatio';
import type { PlaceReading } from '@/features/gestation/hooks/useServiceStartReview';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** «3 toros para 30 vientres», with every female that stays with them. */
export function BullRatioNote({ exposure, stale }: { exposure: PlaceReading['exposure']; stale?: boolean }) {
	if (exposure.bulls === 0 || exposure.females === 0) return null;

	const { level, warning } = assessBullRatio(exposure.bulls, exposure.females);
	const severity = level === 'LOW' || level === 'HIGH' ? 'warning' : level === 'OK' ? 'success' : 'info';

	return (
		<Alert
			severity={severity}
			sx={{ fontSize: 'support', py: 0.5, opacity: stale ? 0.6 : 1, transition: 'opacity .2s' }}
		>
			<Typography sx={{ fontSize: 'data', fontWeight: 600 }}>
				{`${plural(exposure.bulls, 'toro', 'toros')} para ${plural(exposure.females, 'vientre', 'vientres')}`}
			</Typography>
			{warning && <Typography sx={{ fontSize: 'support' }}>{warning}</Typography>}
		</Alert>
	);
}

interface VerificationOutcomeProps {
	reading: PlaceReading | null;
	/** It is being read again: the lines may still change. */
	stale?: boolean;
	/** A move does not change the bulls: the ratio is only told when a service starts. */
	hideRatio?: boolean;
}

/** «Qué va a pasar» with the answers given, as the server tells it. */
export default function VerificationOutcome({ reading, stale = false, hideRatio = false }: VerificationOutcomeProps) {
	if (!reading) return null;

	return (
		<Stack spacing={1.5}>
			{reading.outcome.length > 0 && (
				<Box sx={{ p: 1.5, borderRadius: '6px', bgcolor: 'action.hover', opacity: stale ? 0.6 : 1 }}>
					<Typography
						variant="caption"
						color="text.secondary"
						sx={{ fontWeight: 600, display: 'block', mb: 0.75 }}
					>
						Qué va a pasar
					</Typography>
					<Stack spacing={0.5}>
						{reading.outcome.map((line) => (
							<Stack
								key={line}
								direction="row"
								spacing={1}
								alignItems="flex-start"
							>
								<FuseSvgIcon
									size={16}
									sx={{ color: 'text.secondary', mt: '2px' }}
								>
									heroicons-outline:arrow-right
								</FuseSvgIcon>
								<Typography sx={{ fontSize: 'support' }}>{line}</Typography>
							</Stack>
						))}
					</Stack>
				</Box>
			)}
			{!hideRatio && (
				<BullRatioNote
					exposure={reading.exposure}
					stale={stale}
				/>
			)}
		</Stack>
	);
}
