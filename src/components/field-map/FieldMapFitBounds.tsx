import { useEffect } from 'react';
import { useFieldMap } from './fieldMapContext';
import { fitToBounds } from './fitToBounds';

interface FieldMapFitBoundsProps {
	bbox: [number, number, number, number] | null;
}

/** Frames the box once, when the map loads: later changes leave the view where the user put it. */
export default function FieldMapFitBounds({ bbox }: FieldMapFitBoundsProps) {
	const map = useFieldMap();

	useEffect(() => {
		if (map) fitToBounds(map, bbox);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [map]);

	return null;
}
