import { useEffect } from 'react';
import type { LngLat } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { useFieldMap } from '@/components/field-map/fieldMapContext';

/** Free space around a paddock's label, in pixels. */
const MARGIN = 90;
/** Part of the map the panel covers on a narrow screen, where it opens over it. */
const COVERED_BELOW = 0.62;

interface KeepPaddockInViewProps {
	paddockId: number | null;
	centroid: LngLat | null;
	/** The panel opens over the bottom of the map instead of beside it. */
	coveredBelow: boolean;
}

/** Slides the map just enough when the panel leaves the chosen paddock out of sight. */
export default function KeepPaddockInView({ paddockId, centroid, coveredBelow }: KeepPaddockInViewProps) {
	const map = useFieldMap();

	useEffect(() => {
		if (!map || !centroid) return undefined;

		// The panel narrows the map in this same render: measure it once it has its new size.
		const timer = window.setTimeout(() => {
			map.resize();
			const { clientWidth: width, clientHeight } = map.getContainer();
			const height = coveredBelow ? clientHeight * (1 - COVERED_BELOW) : clientHeight;
			const { x, y } = map.project(centroid);
			const excess = (value: number, size: number) => {
				const margin = Math.min(MARGIN, size / 2);

				return value < margin ? value - margin : Math.max(0, value - (size - margin));
			};
			const [dx, dy] = [excess(x, width), excess(y, height)];

			if (dx !== 0 || dy !== 0) map.panBy([dx, dy]);
		}, 60);

		return () => window.clearTimeout(timer);
		// Only when another paddock is chosen: afterwards the user moves the map freely.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [map, paddockId]);

	return null;
}
