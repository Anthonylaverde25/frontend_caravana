import { Box, Link, Tooltip, Typography } from '@mui/material';
import type { BreedComposition } from '@/core/breeds/domain/entities/Breed';
import { breedShareLines, breedSourceLabel } from '@/ui/breeds/breedCompositionFormat';
import { useRevertCalfBreed } from '@/features/caravans/hooks/useRevertCalfBreed';

interface CaravanBreedValueProps {
	caravanId: number;
	breed: string | null;
	composition: BreedComposition | null;
	emptyValue: string;
}

/**
 * The breed on an animal's record: "Cruza · 75 % Angus · 25 % Hereford", where it comes from (declared,
 * calculated, pure by threshold, chosen by hand) and the fractions in a tooltip. One born here and
 * chosen by hand can go back to what its parents give.
 */
export default function CaravanBreedValue({ caravanId, breed, composition, emptyValue }: CaravanBreedValueProps) {
	const revert = useRevertCalfBreed();

	if (!composition) return <>{breed || emptyValue}</>;

	const source = breedSourceLabel(composition);
	const lines = breedShareLines(composition);
	const canRevert = composition.born_here && composition.breed_source === 'manual';

	return (
		<>
			<Tooltip title={lines.length > 1 ? lines.map((line) => <Box key={line}>{line}</Box>) : ''}>
				<Box
					component="span"
					sx={{ cursor: lines.length > 1 ? 'help' : 'inherit' }}
				>
					{composition.text || breed || emptyValue}
				</Box>
			</Tooltip>
			{source && (
				<Typography
					component="span"
					variant="caption"
					sx={{ display: 'block', color: 'text.secondary' }}
				>
					{source}
					{canRevert && (
						<>
							{' · '}
							<Link
								component="button"
								type="button"
								underline="hover"
								disabled={revert.isPending}
								sx={{ fontSize: 'inherit', verticalAlign: 'baseline' }}
								onClick={() => revert.mutate(caravanId)}
							>
								volver a la propuesta
							</Link>
						</>
					)}
				</Typography>
			)}
		</>
	);
}
