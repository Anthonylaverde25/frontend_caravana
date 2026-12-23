import { Box } from '@mui/material';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { readingOf } from '../map/view/paddockMapReading';
import WaterMark from '../waterlogging/WaterMark';

/** Beside the name: occupied or free, in the color the map gives it, and its water. */
export default function PaddockStatus({ paddock }: { paddock: PaddockOccupancy }) {
	const { color } = readingOf(paddock);
	const free = paddock.kind === 'PEN' ? 'Vacío' : 'Libre';

	return (
		<Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1.5, fontSize: '0.875rem' }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, fontWeight: 500 }}>
				<Box
					aria-hidden
					sx={{
						width: 9,
						height: 9,
						borderRadius: '50%',
						border: 2,
						borderColor: color,
						bgcolor: paddock.isOccupied ? color : 'transparent'
					}}
				/>
				{paddock.isOccupied ? 'Ocupado' : free}
			</Box>
			<WaterMark
				paddock={paddock}
				fontSize="0.8125rem"
			/>
		</Box>
	);
}
