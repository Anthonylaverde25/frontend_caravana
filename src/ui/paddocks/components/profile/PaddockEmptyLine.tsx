import { Box, Typography } from '@mui/material';
import type { LooseBatch, PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { nextActionLabel } from '@/core/paddocks/domain/rules/paddockMapRules';
import { GUTTER } from './lineTableSx';
import TextAction from './TextAction';

interface PaddockEmptyLineProps {
	paddock: PaddockOccupancy;
	/** Batches with animals that are in no paddock today. */
	loose: LooseBatch[];
	/** Null without permission. */
	onBring: (() => void) | null;
}

function looseLabel(loose: LooseBatch[]): string | null {
	if (loose.length === 0) return null;

	if (loose.length > 1) return `Hay ${loose.length} lotes sin potrero.`;

	const [{ name, heads }] = loose;

	return `${name}, con ${heads} ${heads === 1 ? 'cabeza' : 'cabezas'}, está sin potrero.`;
}

/** In place of the batches of a free paddock: whether it can receive one, and which ones wait for a place. */
export default function PaddockEmptyLine({ paddock, loose, onBring }: PaddockEmptyLineProps) {
	return (
		<Box
			sx={{
				display: 'flex',
				flexWrap: 'wrap',
				alignItems: 'center',
				columnGap: 2,
				rowGap: 0.5,
				px: GUTTER,
				py: 2
			}}
		>
			<Typography sx={{ flex: '1 1 260px', fontSize: '0.875rem' }}>
				<strong>No tiene lotes.</strong>
				{` ${[nextActionLabel(paddock, null), looseLabel(loose)].filter(Boolean).join(' ')}`}
			</Typography>
			{onBring && loose.length > 0 && <TextAction onClick={onBring}>Traer a este potrero</TextAction>}
		</Box>
	);
}
