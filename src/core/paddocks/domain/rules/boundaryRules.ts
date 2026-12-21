/**
 * Thresholds and figures of drawn outlines, shared by the map and the paddock screens. The
 * thresholds are the backend's (PaddockBoundaryWarnings), so the preview and the answer agree.
 * Geometry that needs turf lives in boundaryGeometry.ts, loaded only with the map.
 */
export const AREA_GAP_PCT = 5;
export const OVERLAP_PCT = 2;
export const FAR_FROM_FIELD_KM = 30;
export const LARGE_AREA_HA = 5000;

/** (measured − declared) / declared in %, 2 decimals; null without declared hectares. */
export function areaGapPct(measuredHa: number, declaredHa: string | null): number | null {
	const declared = declaredHa === null ? NaN : Number(declaredHa);

	return Number.isFinite(declared) && declared > 0
		? Math.round(((measuredHa - declared) / declared) * 10000) / 100
		: null;
}

/** Whether a gap is large enough to show both figures and let the producer choose (MP4). */
export const isAreaMismatch = (gapPct: number | null) => gapPct !== null && Math.abs(gapPct) > AREA_GAP_PCT;

/** Measured hectares rounded as the paddock keeps them; null when that rounds to zero (DI5). */
export function adoptableHa(measuredAreaHa: string | null): string | null {
	if (measuredAreaHa === null) return null;

	const rounded = Math.round(Number(measuredAreaHa) * 100) / 100;

	return rounded > 0 ? rounded.toFixed(2) : null;
}

export interface MeasuredArea {
	/** Hectares of the drawn outline. */
	measuredHa: number;
	gapPct: number | null;
	/** The gap is large enough to show both and let the producer choose (MP4). */
	mismatch: boolean;
	/** What «Usar las medidas» would keep; null when it rounds to zero or already is the declared one. */
	adoptable: string | null;
}

/** The measured side of a paddock's surface; null without an outline. Indicators keep the declared one. */
export function measuredArea(paddock: { areaHa: string | null; measuredAreaHa: string | null }): MeasuredArea | null {
	if (paddock.measuredAreaHa === null) return null;

	const measuredHa = Number(paddock.measuredAreaHa);
	const gapPct = areaGapPct(measuredHa, paddock.areaHa);
	const adoptable = adoptableHa(paddock.measuredAreaHa);
	const alreadyDeclared =
		adoptable !== null && paddock.areaHa !== null && Number(paddock.areaHa) === Number(adoptable);

	return { measuredHa, gapPct, mismatch: isAreaMismatch(gapPct), adoptable: alreadyDeclared ? null : adoptable };
}

/** "+4,3 %" / "-36,9 %". */
export const signedPct = (pct: number) =>
	`${pct > 0 ? '+' : ''}${pct.toLocaleString('es-AR', { maximumFractionDigits: 1 })} %`;
