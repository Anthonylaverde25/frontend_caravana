import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { GeoRing } from '@/core/paddocks/domain/entities/PaddockBoundary';

const SIZE = 56;
const MARGIN = 4;

/** The ring fitted in the square, north up; longitude shrinks with latitude, as on the ground. */
function pointsOf(ring: GeoRing): string {
	const scaleX = Math.cos((ring[0][1] * Math.PI) / 180);
	const xs = ring.map(([lng]) => lng * scaleX);
	const ys = ring.map(([, lat]) => -lat);
	const [minX, minY] = [Math.min(...xs), Math.min(...ys)];
	const [width, height] = [Math.max(...xs) - minX, Math.max(...ys) - minY];
	const scale = (SIZE - 2 * MARGIN) / Math.max(width, height, Number.EPSILON);

	return xs
		.map((x, index) => {
			const left = (SIZE - width * scale) / 2 + (x - minX) * scale;
			const top = (SIZE - height * scale) / 2 + (ys[index] - minY) * scale;

			return `${left.toFixed(1)},${top.toFixed(1)}`;
		})
		.join(' ');
}

/** The paddock's own shape, in the color of its state: what ties the sheet to the map. */
export default function PaddockOutline({ ring, color }: { ring: GeoRing | null; color: string }) {
	if (!ring?.length) {
		return (
			<Box
				sx={{
					display: 'grid',
					placeItems: 'center',
					width: SIZE,
					height: SIZE,
					flexShrink: 0,
					borderRadius: '12px',
					bgcolor: alpha(color, 0.16),
					color
				}}
			>
				<FuseSvgIcon size={24}>heroicons-outline:map</FuseSvgIcon>
			</Box>
		);
	}

	return (
		<Box
			component="svg"
			viewBox={`0 0 ${SIZE} ${SIZE}`}
			aria-hidden
			sx={{ width: SIZE, height: SIZE, flexShrink: 0 }}
		>
			<polygon
				points={pointsOf(ring)}
				fill={alpha(color, 0.28)}
				stroke={color}
				strokeWidth={2}
				strokeLinejoin="round"
			/>
		</Box>
	);
}
