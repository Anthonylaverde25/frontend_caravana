import { useEffect, useReducer } from 'react';
import { Box } from '@mui/material';
import type { PaddockBoundary } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { useFieldMap } from '@/components/field-map/fieldMapContext';

interface MapMoveArrowProps {
	batchName: string;
	heads: number;
	/** Undefined when the paddock is not drawn, or the batch is in none. */
	from: PaddockBoundary | undefined;
	to: PaddockBoundary;
	/** The destination is not a rested, empty paddock. */
	alert: boolean;
}

type Point = [number, number];

/** Half of a paddock's label: the arrow starts and ends at its edge, not under it. */
const LABEL_HALF: Point = [72, 27];
/** The same downwards, where the tag of who leaves or enters hangs from the label. */
const LABEL_HALF_BELOW: Point = [100, 56];
const HEAD = 19;
const TAG_OFFSET = 26;

function Tag({ at: [x, y], color, children }: { at: Point; color: string; children: string }) {
	return (
		<Box
			sx={{
				position: 'absolute',
				left: x,
				top: y + TAG_OFFSET,
				transform: 'translateX(-50%)',
				px: 1,
				py: 0.3,
				borderRadius: '6px',
				border: `1.5px dashed ${color}`,
				bgcolor: '#FFFFFF',
				color: '#1F232B',
				fontSize: '0.72rem',
				fontWeight: 600,
				whiteSpace: 'nowrap'
			}}
		>
			{children}
		</Box>
	);
}

function curve(from: Point, to: Point) {
	const [width, height] = [Math.abs(from[0] - to[0]), Math.abs(from[1] - to[1])];
	// It bows upwards, or sideways between paddocks one above the other: never over their labels.
	const control: Point =
		width >= height
			? [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - Math.min(130, 40 + width / 4)]
			: [Math.max(from[0], to[0]) + LABEL_HALF[0] + Math.min(130, 40 + height / 4), (from[1] + to[1]) / 2];
	const edge = ([x, y]: Point): Point => {
		const [dx, dy] = [control[0] - x, control[1] - y];
		const [halfWidth, halfHeight] = dy > 0 ? LABEL_HALF_BELOW : LABEL_HALF;
		const reach = Math.min(halfWidth / (Math.abs(dx) || 1), halfHeight / (Math.abs(dy) || 1));

		return [x + dx * reach, y + dy * reach];
	};
	const [start, end] = [edge(from), edge(to)];
	const angle = Math.atan2(end[1] - control[1], end[0] - control[0]);
	const back = (turn: number): Point => [
		end[0] - HEAD * Math.cos(angle + turn),
		end[1] - HEAD * Math.sin(angle + turn)
	];
	const tip: Point = [end[0] - 14 * Math.cos(angle), end[1] - 14 * Math.sin(angle)];

	return {
		line: `M${start.join(' ')}Q${control.join(' ')} ${tip.join(' ')}`,
		head: [end, back(0.42), back(-0.42)].map((p) => p.join(',')).join(' ')
	};
}

/** The move drawn over the photo: the arrow, the marked destination, and who leaves and enters. */
export default function MapMoveArrow({ batchName, heads, from, to, alert }: MapMoveArrowProps) {
	const map = useFieldMap();
	const [, redraw] = useReducer((count: number) => count + 1, 0);

	useEffect(() => {
		if (!map) return undefined;

		map.on('move', redraw);
		map.on('resize', redraw);

		return () => {
			map.off('move', redraw);
			map.off('resize', redraw);
		};
	}, [map]);

	if (!map) return null;

	const project = (point: Point): Point => {
		const { x, y } = map.project(point);

		return [x, y];
	};
	const start = from ? project(from.centroid) : null;
	const end = project(to.centroid);
	const arrow = start ? curve(start, end) : null;

	return (
		<Box
			aria-hidden="true"
			sx={{ position: 'absolute', inset: 0, zIndex: 1, overflow: 'hidden', pointerEvents: 'none' }}
		>
			<svg
				width="100%"
				height="100%"
				style={{ position: 'absolute', inset: 0 }}
			>
				<polygon
					points={to.ring.map((point) => project(point).join(',')).join(' ')}
					fill="none"
					stroke={alert ? '#EA580C' : '#FFFFFF'}
					strokeWidth={4.5}
					strokeDasharray="9 6"
				/>
				{arrow && (
					<>
						<path
							d={arrow.line}
							fill="none"
							stroke="#FFFFFF"
							strokeWidth={3}
							strokeDasharray="8 6"
						/>
						<polygon
							points={arrow.head}
							fill="#FFFFFF"
						/>
					</>
				)}
			</svg>
			{start && (
				<Tag
					at={start}
					color="#94A3B8"
				>
					{`Sale ${batchName}`}
				</Tag>
			)}
			<Tag
				at={end}
				color={alert ? '#EA580C' : '#047857'}
			>
				{`Entra ${batchName} · ${heads.toLocaleString('es-AR')} cab.`}
			</Tag>
		</Box>
	);
}
