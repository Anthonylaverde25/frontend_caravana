import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { GeoRing } from '@/core/paddocks/domain/entities/PaddockBoundary';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { usePaddockBoundaries } from '@/features/paddocks/hooks/usePaddockBoundaries';
import { readingOf } from '../map/view/paddockMapReading';
import TextAction from './TextAction';

const WIDTH = 260;
const MAX_HEIGHT = 170;
const MARGIN = 3;

/** Every ring in one drawing, north up; longitude shrinks with latitude, as on the ground. */
function fieldDrawing(rings: GeoRing[]) {
	const scaleX = Math.cos((rings[0][0][1] * Math.PI) / 180);
	const flat = rings.map((ring) => ring.map(([lng, lat]) => [lng * scaleX, -lat]));
	const xs = flat.flat().map(([x]) => x);
	const ys = flat.flat().map(([, y]) => y);
	const [minX, minY] = [Math.min(...xs), Math.min(...ys)];
	const [width, height] = [Math.max(...xs) - minX, Math.max(...ys) - minY];
	const scale = Math.min(
		(WIDTH - 2 * MARGIN) / Math.max(width, Number.EPSILON),
		(MAX_HEIGHT - 2 * MARGIN) / Math.max(height, Number.EPSILON)
	);

	return {
		width: width * scale + 2 * MARGIN,
		height: height * scale + 2 * MARGIN,
		points: flat.map((ring) =>
			ring
				.map(
					([x, y]) =>
						`${(MARGIN + (x - minX) * scale).toFixed(1)},${(MARGIN + (y - minY) * scale).toFixed(1)}`
				)
				.join(' ')
		)
	};
}

/** Where the paddock is in the field: its outline in the color of its state among the others in grey. */
export default function PaddockLocator({ paddock, onOpenMap }: { paddock: PaddockOccupancy; onOpenMap: () => void }) {
	const { data } = usePaddockBoundaries();
	const boundaries = (data?.boundaries ?? []).filter((b) => b.isActive);
	const own = boundaries.findIndex((b) => b.paddockId === paddock.id);

	if (own < 0) return null;

	const { color } = readingOf(paddock);
	const { width, height, points } = fieldDrawing(boundaries.map((b) => b.ring));

	return (
		<Box sx={{ pb: 1.5 }}>
			<Box
				component="svg"
				viewBox={`0 0 ${width} ${height}`}
				role="img"
				aria-label={`${paddock.name} en el campo`}
				sx={{ display: 'block', width: '100%', maxWidth: 420, mb: 1, color: 'divider' }}
			>
				{points.map(
					(outline, index) =>
						index !== own && (
							<polygon
								key={boundaries[index].id}
								points={outline}
								fill="currentColor"
							/>
						)
				)}
				<Box
					component="polygon"
					points={points[own]}
					stroke={color}
					strokeWidth={1.5}
					strokeLinejoin="round"
					sx={{ fill: (theme) => (paddock.isOccupied ? alpha(color, 0.8) : theme.palette.background.paper) }}
				/>
			</Box>
			<TextAction onClick={onOpenMap}>Ver en el mapa</TextAction>
		</Box>
	);
}
