import { useEffect } from 'react';
import { useFieldMap } from './fieldMapContext';

/**
 * Folds the photo credits behind their (i) button, as MapLibre does on the first drag. For small maps,
 * where they would cover half the field; the screen then names Esri next to the map.
 */
export default function FieldMapFoldedCredits() {
	const map = useFieldMap();

	useEffect(() => {
		if (!map) return undefined;

		const fold = () => {
			const credits = map.getContainer().querySelector('.maplibregl-ctrl-attrib');
			credits?.classList.remove('maplibregl-compact-show');
			credits?.removeAttribute('open');
		};

		fold();
		// The credits arrive with the first tiles and may open again.
		map.once('idle', fold);

		return () => {
			map.off('idle', fold);
		};
	}, [map]);

	return null;
}
