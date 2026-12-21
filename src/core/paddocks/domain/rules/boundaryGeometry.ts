import area from '@turf/area';
import intersect from '@turf/intersect';
import { featureCollection, polygon } from '@turf/helpers';
import { BoundaryWarning, GeoRing, LngLat } from '../entities/PaddockBoundary';
import { areaGapPct, FAR_FROM_FIELD_KM, isAreaMismatch, LARGE_AREA_HA, OVERLAP_PCT } from './boundaryRules';

/**
 * Live measures and warnings of an outline being drawn (turf). Only the map imports this file, so
 * turf travels in the map's lazy bundle. Overlap is only checked here (MP5): the backend does not
 * clip polygons.
 */
const EARTH_RADIUS_KM = 6371.0088;

const hectares = (value: number, digits = 2) =>
	value.toLocaleString('es-AR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Geodesic hectares of a closed ring: the same formula and radius as the backend. */
export function ringAreaHa(ring: GeoRing): number {
	return ring.length < 4 ? 0 : area(polygon([ring])) / 10000;
}

function distanceKm([lng1, lat1]: LngLat, [lng2, lat2]: LngLat): number {
	const rad = Math.PI / 180;
	const h =
		Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
		Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lng2 - lng1) * rad) / 2) ** 2;

	return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

function ringCenter(ring: GeoRing): LngLat {
	const points = ring.slice(0, -1);

	return [points.reduce((s, p) => s + p[0], 0) / points.length, points.reduce((s, p) => s + p[1], 0) / points.length];
}

/** Hectares the new ring shares with another one. */
function sharedHa(ring: GeoRing, other: GeoRing): number {
	const shared = intersect(featureCollection([polygon([ring]), polygon([other])]));

	return shared ? area(shared) / 10000 : 0;
}

export interface OtherOutline {
	name: string;
	ring: GeoRing;
	centroid: LngLat;
}

/** Warnings of a ring being drawn, against the paddock's declared hectares and the other outlines. */
export function previewWarnings(ring: GeoRing, declaredHa: string | null, others: OtherOutline[]): BoundaryWarning[] {
	const measured = ringAreaHa(ring);

	if (measured <= 0) return [];

	const warnings: BoundaryWarning[] = [];
	const gap = areaGapPct(measured, declaredHa);

	if (gap !== null && isAreaMismatch(gap)) {
		warnings.push({
			code: 'AREA_MISMATCH',
			message: `Medidas: ${hectares(measured)} ha; declaradas: ${hectares(Number(declaredHa))} ha (${gap > 0 ? '+' : ''}${hectares(gap, 1)} %).`
		});
	}

	for (const other of others) {
		const shared = sharedHa(ring, other.ring);

		if ((shared / measured) * 100 > OVERLAP_PCT) {
			warnings.push({ code: 'OVERLAP', message: `Se superpone ${hectares(shared)} ha con ${other.name}.` });
		}
	}

	if (others.length > 0) {
		const field: LngLat = [
			others.reduce((s, o) => s + o.centroid[0], 0) / others.length,
			others.reduce((s, o) => s + o.centroid[1], 0) / others.length
		];
		const km = distanceKm(ringCenter(ring), field);

		if (km > FAR_FROM_FIELD_KM) {
			warnings.push({ code: 'FAR_FROM_FIELD', message: `Quedó a ${Math.round(km)} km de los demás potreros.` });
		}
	}

	if (measured > LARGE_AREA_HA) {
		warnings.push({
			code: 'LARGE_AREA',
			message: `Mide ${hectares(measured)} ha: revisá que no abarque más de un potrero.`
		});
	}

	return warnings;
}
