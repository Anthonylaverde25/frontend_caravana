import { useEffect } from 'react';
import { useFieldMap } from './fieldMapContext';
import { fitToBounds } from './fitToBounds';

interface FieldMapFitBoundsProps {
	bbox: [number, number, number, number] | null;
	/** Width of what covers the map on its left (a legend); ignored when the map is too narrow for it. */
	coveredLeft?: number;
	/** Height of what covers the map at its bottom. */
	coveredBottom?: number;
}

/** Frames the box once, when the map loads: later changes leave the view where the user put it. */
export default function FieldMapFitBounds({ bbox, coveredLeft = 0, coveredBottom = 0 }: FieldMapFitBoundsProps) {
	const map = useFieldMap();

	useEffect(() => {
		if (map) {
			const roomy = map.getContainer().clientWidth > coveredLeft * 3;
			fitToBounds(map, bbox, false, roomy ? coveredLeft : 0, coveredBottom);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [map]);

	return null;
}
