import { PaddockKind } from './Paddock';

/** A [longitude, latitude] pair in WGS84 degrees, as GeoJSON orders it. */
export type LngLat = [number, number];

/** The outline's points, closed: the first point is repeated at the end. */
export type GeoRing = LngLat[];

/** [minLng, minLat, maxLng, maxLat], as GeoJSON bbox. */
export type GeoBBox = [number, number, number, number];

/** The current outline of a paddock, as the map shows it. */
export interface PaddockBoundary {
	/** Id of the outline version. */
	id: number;
	paddockId: number;
	ring: GeoRing;
	name: string;
	code: string | null;
	kind: PaddockKind;
	isActive: boolean;
	declaredAreaHa: string | null;
	measuredAreaHa: string;
	/** (measured − declared) / declared in %; null without declared hectares. */
	areaGapPct: number | null;
	centroid: LngLat;
	drawnAt: string | null;
	drawnBy: string | null;
}

export interface PaddockBoundaryMap {
	boundaries: PaddockBoundary[];
	/** Box framing every outline; null when nothing is drawn yet. */
	bbox: GeoBBox | null;
}

export type BoundaryWarningCode = 'AREA_MISMATCH' | 'FAR_FROM_FIELD' | 'LARGE_AREA' | 'OVERLAP';

/** A warning about an outline: it never blocks the save. */
export interface BoundaryWarning {
	code: BoundaryWarningCode;
	message: string;
}

export interface DrawnBoundary {
	boundary: PaddockBoundary;
	warnings: BoundaryWarning[];
}
