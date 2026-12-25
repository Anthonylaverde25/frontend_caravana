import { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { readingOf } from './paddockMapReading';
import { movableBatchesOf, type MovableBatch } from '../move/usePaddocksMapMove';
import DrawerAction from '@/components/detail-drawer/DrawerAction';

const FOLDED = 3;

interface PaddockMapBatchesProps {
	occupancy: PaddockOccupancy;
	/** Null when the user may not move batches. */
	onMove: ((batch: MovableBatch) => void) | null;
}

/** The batches inside, the largest first, each with its part of the heads; past a few, the rest unfolds. */
export default function PaddockMapBatches({ occupancy, onMove }: PaddockMapBatchesProps) {
	const [open, setOpen] = useState(false);
	const { color } = readingOf(occupancy);
	const batches = movableBatchesOf(occupancy).sort((a, b) => b.heads - a.heads);
	// Hiding a single batch would take the same room as showing it.
	const folds = batches.length > FOLDED + 1;
	const total = Math.max(
		1,
		batches.reduce((sum, batch) => sum + batch.heads, 0)
	);
	const shown = folds && !open ? batches.slice(0, FOLDED) : batches;

	return (
		<Box>
			<Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
				<Typography
					component="h3"
					sx={{ fontSize: 'data', fontWeight: 600 }}
				>
					Lotes adentro
				</Typography>
				<Typography sx={{ fontSize: 'support', color: 'text.secondary', mr: onMove ? 5.5 : 0 }}>
					cabezas
				</Typography>
			</Box>
			<Box
				component="ul"
				sx={{ listStyle: 'none', m: 0, mt: 0.5, p: 0 }}
			>
				{shown.map((batch) => (
					<Box
						key={batch.id}
						component="li"
						sx={{
							display: 'flex',
							alignItems: 'center',
							gap: 1.5,
							minHeight: 52,
							mx: -1.5,
							px: 1.5,
							borderRadius: '8px',
							'&:hover': { bgcolor: 'action.hover' }
						}}
					>
						<Box sx={{ flex: 1, minWidth: 0 }}>
							<Typography sx={{ fontSize: 'data' }}>{batch.name}</Typography>
							{batches.length > 1 && (
								<Box
									sx={{
										mt: 0.75,
										height: 4,
										borderRadius: '2px',
										bgcolor: alpha(color, 0.12),
										overflow: 'hidden'
									}}
								>
									<Box
										sx={{
											height: 4,
											borderRadius: '2px',
											width: `${(batch.heads / total) * 100}%`,
											bgcolor: alpha(color, 0.7)
										}}
									/>
								</Box>
							)}
						</Box>
						<Typography
							sx={{
								minWidth: 32,
								textAlign: 'right',
								fontSize: 'data',
								fontWeight: 500,
								fontVariantNumeric: 'tabular-nums'
							}}
						>
							{batch.heads.toLocaleString('es-AR')}
						</Typography>
						{onMove && (
							<DrawerAction
								label={`Mover ${batch.name}`}
								icon="heroicons-outline:arrows-right-left"
								onClick={() => onMove(batch)}
							/>
						)}
					</Box>
				))}
			</Box>
			{folds && (
				<Button
					onClick={() => setOpen(!open)}
					aria-expanded={open}
					sx={{ minHeight: 44, px: 1.5, ml: -1.5, fontWeight: 500, textTransform: 'none' }}
				>
					{open ? 'Ver menos' : `Ver los ${batches.length} lotes`}
				</Button>
			)}
		</Box>
	);
}
