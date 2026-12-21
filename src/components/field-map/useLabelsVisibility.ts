import { useEffect } from 'react';
import type { Map as MapLibreMap } from 'maplibre-gl';

/**
 * Roads and place names over the photo, on or off (MP6, DI8). They are the non-raster layers the
 * Esri style brings, hidden with their visibility so the photo and our own layers stay as they are.
 *
 * @param referenceLayerIds layers of the base style that are not the photo, read when it loaded
 */
export function useLabelsVisibility(map: MapLibreMap | null, referenceLayerIds: string[], visible: boolean): void {
	useEffect(() => {
		if (!map) return;

		for (const id of referenceLayerIds) {
			if (map.getLayer(id)) {
				map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
			}
		}
	}, [map, referenceLayerIds, visible]);
}
