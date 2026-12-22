import { Alert, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { BreedingStepVoidPreview } from '@/core/batches/domain/breedingStep';

/** What undoing the step puts back, or what prevents it, as the API tells it. */
export default function VoidBreedingStepEffects({ preview }: { preview: BreedingStepVoidPreview }) {
	if (!preview.can_void) {
		return (
			<Alert
				severity="error"
				sx={{ borderRadius: '6px' }}
			>
				<Typography sx={{ fontSize: '0.85rem', fontWeight: 600, mb: 0.5 }}>
					Este paso no se puede deshacer:
				</Typography>
				{preview.blockers.map((blocker) => (
					<Typography
						key={blocker}
						sx={{ fontSize: '0.85rem' }}
					>
						{blocker}
					</Typography>
				))}
			</Alert>
		);
	}

	return (
		<Stack spacing={0.75}>
			{preview.effects.map((effect) => (
				<Stack
					key={effect}
					direction="row"
					spacing={1}
					alignItems="flex-start"
				>
					<FuseSvgIcon
						size={16}
						sx={{ color: 'success.main', mt: '2px' }}
					>
						heroicons-outline:arrow-uturn-left
					</FuseSvgIcon>
					<Typography sx={{ fontSize: '0.875rem' }}>{effect}</Typography>
				</Stack>
			))}
		</Stack>
	);
}
