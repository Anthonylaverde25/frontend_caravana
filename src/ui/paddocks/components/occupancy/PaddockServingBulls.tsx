import { Stack, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { serviceEnded, servingAwayLines, servingHereLines } from './servingBullsText';

const titleSx = { fontSize: 'min', fontWeight: 600, color: 'text.secondary' } as const;
const lineSx = { fontSize: 'support', fontVariantNumeric: 'tabular-nums' } as const;

/**
 * Bulls counted where they physically are: those serving here (from a batch elsewhere) and those of
 * the batches here serving in another paddock. They never change batch: this is only where they are.
 */
export default function PaddockServingBulls({ paddock }: { paddock: PaddockOccupancy }) {
	const here = servingHereLines(paddock.bullsServingHere, paddock.service);
	const away = servingAwayLines(paddock.bullsServingAway);

	if (here.length === 0 && away.length === 0) return null;

	return (
		<Stack
			spacing={1}
			sx={{ px: 3, pt: 2 }}
		>
			{here.length > 0 && (
				<Stack spacing={0.25}>
					<Typography sx={titleSx}>{serviceEnded(paddock.service) ? 'Toros solos acá' : 'Toros en servicio acá'}</Typography>
					{here.map((line) => (
						<Typography
							key={line}
							sx={lineSx}
						>
							{line}
						</Typography>
					))}
				</Stack>
			)}
			{away.length > 0 && (
				<Stack spacing={0.25}>
					<Typography sx={titleSx}>{`Sirviendo afuera (${paddock.bullsServingAway.length})`}</Typography>
					{away.map((line) => (
						<Typography
							key={line}
							sx={lineSx}
						>
							{line}
						</Typography>
					))}
					<Typography sx={{ fontSize: 'min', color: 'text.secondary' }}>
						Siguen siendo de su lote; se cuentan en el potrero donde están.
					</Typography>
				</Stack>
			)}
		</Stack>
	);
}
