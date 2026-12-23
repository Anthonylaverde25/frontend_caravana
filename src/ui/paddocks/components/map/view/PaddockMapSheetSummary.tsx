import { Box, Typography } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { MovableBatch } from '../move/usePaddocksMapMove';
import PaddockMapBatches from './PaddockMapBatches';
import PaddockMapLastBatches from './PaddockMapLastBatches';
import PaddockMapUse from './PaddockMapUse';
import PaddockMapWater from './PaddockMapWater';
import PaddockMapWaterTable from './PaddockMapWaterTable';

interface PaddockMapSheetSummaryProps {
	/** Null for an archived paddock: it has no state today. */
	occupancy: PaddockOccupancy | null;
	/** Null when the user may not move batches. */
	onMove: ((batch: MovableBatch) => void) | null;
}

/** The chosen paddock today: the batches inside, or the last ones, and what grows in it. */
export default function PaddockMapSheetSummary({ occupancy, onMove }: PaddockMapSheetSummaryProps) {
	const hasBatches = !!occupancy && occupancy.batches.length > 0;
	const lastLeftOn = occupancy && !occupancy.isOccupied ? occupancy.lastLeftOn : null;
	const isPasture = occupancy?.kind === 'PASTURE';

	if (!occupancy || (!hasBatches && !lastLeftOn && !isPasture)) {
		return (
			<Typography sx={{ px: 3, py: 2, fontSize: '0.875rem', color: 'text.secondary' }}>
				No tiene lotes adentro.
			</Typography>
		);
	}

	return (
		<Box sx={{ px: 3, py: hasBatches ? 2 : 1.5 }}>
			{hasBatches && (
				<PaddockMapBatches
					occupancy={occupancy}
					onMove={onMove}
				/>
			)}
			{(isPasture || lastLeftOn) && (
				<Box sx={hasBatches ? { mt: 1, pt: 1, borderTop: 1, borderColor: 'divider' } : undefined}>
					{isPasture && <PaddockMapUse paddock={occupancy} />}
					{isPasture && <PaddockMapWater paddock={occupancy} />}
					{isPasture && <PaddockMapWaterTable paddock={occupancy} />}
					{lastLeftOn && (
						<PaddockMapLastBatches
							paddockId={occupancy.id}
							leftOn={lastLeftOn}
						/>
					)}
				</Box>
			)}
		</Box>
	);
}
