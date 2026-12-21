import { useEffect, useRef } from 'react';
import type { Map as MapLibreMap, MapMouseEvent } from 'maplibre-gl';
import { GeoRing } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { BOUNDARY_LAYERS } from '../boundaryLayerStyle';

/** Room the edit panel takes on the left, so the framed outline is not hidden under it. */
const PANEL_PADDING = { top: 64, right: 64, bottom: 48, left: 340 };

interface EditMapGuides {
	paddockId: number | null;
	/** The saved outline of the chosen paddock, to frame it. */
	savedRing: GeoRing | null;
	/** A click on the photo with no paddock chosen yet. */
	onClickWithoutPaddock: () => void;
}

/**
 * Two map behaviors of the edit mode: choosing a drawn paddock frames its outline beside the panel,
 * and a click on the photo before choosing one tells the producer to choose first (a click on a
 * drawn outline chooses it, so it says nothing).
 */
export function useEditMapGuides(
	map: MapLibreMap | null,
	{ paddockId, savedRing, onClickWithoutPaddock }: EditMapGuides
) {
	const ringRef = useRef(savedRing);
	ringRef.current = savedRing;
	const hintRef = useRef(onClickWithoutPaddock);
	hintRef.current = onClickWithoutPaddock;

	useEffect(() => {
		const ring = ringRef.current;

		if (!map || paddockId === null || !ring) return;

		const lngs = ring.map(([lng]) => lng);
		const lats = ring.map(([, lat]) => lat);
		map.fitBounds(
			[
				[Math.min(...lngs), Math.min(...lats)],
				[Math.max(...lngs), Math.max(...lats)]
			],
			{ padding: PANEL_PADDING, maxZoom: 17, duration: 600 }
		);
	}, [map, paddockId]);

	useEffect(() => {
		if (!map || paddockId !== null) return undefined;

		const onClick = (event: MapMouseEvent) => {
			const onOutline =
				!!map.getLayer(BOUNDARY_LAYERS.fill) &&
				map.queryRenderedFeatures(event.point, { layers: [BOUNDARY_LAYERS.fill] }).length > 0;

			if (!onOutline) hintRef.current();
		};

		map.on('click', onClick);
		return () => {
			map.off('click', onClick);
		};
	}, [map, paddockId]);
}
