import { Box, Button, Typography } from '@mui/material';
import type { PaddockOccupant } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import { kgLabel } from '../navigatorFormat';

interface PaddockSheetBatchesProps {
	batches: PaddockOccupant[];
	activityOf: (batchId: number) => string | null;
	canMove: boolean;
	onOpen: (batchId: number) => void;
	onMove: (batch: PaddockOccupant) => void;
}

const columns = 'minmax(0, 1.6fr) 110px 80px minmax(0, 1fr) 90px 150px';
const headSx = { fontSize: '0.72rem', fontWeight: 600, color: 'text.secondary' } as const;

/** The batches the paddock holds: each one opens its own sheet or moves alone. */
export function PaddockSheetBatches({ batches, activityOf, canMove, onOpen, onMove }: PaddockSheetBatchesProps) {
	return (
		<Box sx={{ px: 3, overflowX: 'auto' }}>
			<Box
				role="table"
				aria-label="Lotes del potrero"
				sx={{ minWidth: 620 }}
			>
				<Box
					role="row"
					sx={{
						display: 'grid',
						gridTemplateColumns: columns,
						gap: 1,
						py: 1,
						borderBottom: 1,
						borderColor: 'divider'
					}}
				>
					<Typography
						role="columnheader"
						sx={headSx}
					>
						Lote
					</Typography>
					<Typography
						role="columnheader"
						sx={headSx}
					>
						Actividad
					</Typography>
					<Typography
						role="columnheader"
						sx={{ ...headSx, textAlign: 'right' }}
					>
						Cabezas
					</Typography>
					<Typography
						role="columnheader"
						sx={headSx}
					>
						Peso
					</Typography>
					<Typography
						role="columnheader"
						sx={headSx}
					>
						Hembras
					</Typography>
					<span />
				</Box>
				{batches.map((b) => (
					<Box
						key={b.id}
						role="row"
						sx={{
							display: 'grid',
							gridTemplateColumns: columns,
							gap: 1,
							alignItems: 'center',
							py: 1,
							borderBottom: 1,
							borderColor: 'divider'
						}}
					>
						<Box sx={{ minWidth: 0 }}>
							<Typography
								role="cell"
								noWrap
								sx={{ fontSize: '0.85rem', fontWeight: 700 }}
							>
								{b.name}
							</Typography>
							<Typography
								sx={{ fontSize: '0.7rem', color: 'text.secondary' }}
							>{`en el potrero ${sinceLabel(b.days ?? 0)}`}</Typography>
						</Box>
						<Typography
							role="cell"
							sx={{
								fontSize: '0.72rem',
								fontWeight: 700,
								color: 'info.dark',
								textTransform: 'uppercase'
							}}
						>
							{activityOf(b.id) ?? '—'}
						</Typography>
						<Typography
							role="cell"
							sx={{ fontSize: '0.85rem', fontWeight: 600, textAlign: 'right' }}
						>
							{b.heads}
						</Typography>
						<Typography
							role="cell"
							sx={{ fontSize: '0.82rem', color: 'text.secondary' }}
						>
							{kgLabel(b.totalKg)}
						</Typography>
						<Typography
							role="cell"
							sx={{ fontSize: '0.82rem', color: 'text.secondary' }}
						>
							{b.females || '—'}
						</Typography>
						<Box
							role="cell"
							sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}
						>
							{canMove && (
								<Button
									size="small"
									onClick={() => onMove(b)}
									sx={{ textTransform: 'none', fontWeight: 600, minWidth: 0 }}
								>
									Mover
								</Button>
							)}
							<Button
								size="small"
								onClick={() => onOpen(b.id)}
								sx={{ textTransform: 'none', fontWeight: 700, minWidth: 0 }}
							>
								Ver lote
							</Button>
						</Box>
					</Box>
				))}
			</Box>
		</Box>
	);
}

export default PaddockSheetBatches;
