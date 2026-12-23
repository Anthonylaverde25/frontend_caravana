import type { Map as MapLibreMap } from 'maplibre-gl';

/**
 * Where the map opens while a company has no outline yet: INTA Balcarce, route 226 (the test field
 * of the analysis). Once anything is drawn, the outlines say where the field is (MP7).
 */
export const REFERENCE_FIELD: [number, number] = [-58.2985, -37.764];
export const REFERENCE_ZOOM = 14;

/** Pixels left free around the box, or more on the left and below where something covers the map. */
const PADDING = 48;

/** Frames a [minLng, minLat, maxLng, maxLat] box, or the reference field without one. */
export function fitToBounds(
	map: MapLibreMap,
	bbox: [number, number, number, number] | null,
	animate = false,
	coveredLeft = 0,
	coveredBottom = 0
): void {
	if (!bbox) {
		map.jumpTo({ center: REFERENCE_FIELD, zoom: REFERENCE_ZOOM });
		return;
	}

	map.fitBounds(
		[
			[bbox[0], bbox[1]],
			[bbox[2], bbox[3]]
		],
		{
			padding: { top: PADDING, right: PADDING, bottom: PADDING + coveredBottom, left: PADDING + coveredLeft },
			maxZoom: 16,
			duration: animate ? 600 : 0
		}
	);
}
