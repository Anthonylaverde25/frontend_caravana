import { Box, Button, Stack, Typography } from '@mui/material';
import type { LooseBatch } from '@/core/paddocks/domain/entities/PaddockOccupancy';

interface LooseBatchesLineProps {
	batches: LooseBatch[];
	canMove: boolean;
	onPlace: (batch: LooseBatch) => void;
}

/** Under the table: the batches with animals that are in no paddock, each with its way in. */
export default function LooseBatchesLine({ batches, canMove, onPlace }: LooseBatchesLineProps) {
	if (batches.length === 0) return null;

	return (
		<Stack
			direction="row"
			flexWrap="wrap"
			alignItems="center"
			columnGap={2}
			rowGap={0.5}
			sx={{ fontSize: '0.82rem', color: 'text.secondary' }}
		>
			<Typography sx={{ fontSize: 'inherit' }}>
				{batches.length === 1 ? '1 lote sin potrero:' : `${batches.length} lotes sin potrero:`}
			</Typography>
			{batches.map((batch) => (
				<Box
					key={batch.id}
					sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}
				>
					<span>
						<Box
							component="strong"
							sx={{ fontWeight: 600, color: 'text.primary' }}
						>
							{batch.name}
						</Box>
						{`, ${batch.heads} cab.`}
					</span>
					{canMove && (
						<Button
							size="small"
							variant="text"
							aria-label={`Ubicar ${batch.name}`}
							onClick={() => onPlace(batch)}
							sx={{ minWidth: 0, px: 0.75, fontWeight: 600, textTransform: 'none' }}
						>
							Ubicar
						</Button>
					)}
				</Box>
			))}
		</Stack>
	);
}
