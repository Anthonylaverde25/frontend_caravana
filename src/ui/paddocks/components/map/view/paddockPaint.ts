import type { PaddockLandUse } from '@/core/paddocks/domain/entities/PaddockCover';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { coverLabel, LAND_USE_SHORT_LABEL } from '@/core/paddocks/domain/rules/paddockCoverRules';
import {
	loadStep,
	occupiedStep,
	RestStage,
	restShortLabel,
	restStage,
	ScaleStep,
	standingCrop
} from '@/core/paddocks/domain/rules/paddockMapRules';
import { sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import { BOUNDARY_COLORS } from '../boundaryLayerStyle';

/** What the fill of the outlines tells. */
export type PaddockMapLayer = 'occupancy' | 'load' | 'use';

type Scale = Record<ScaleStep, string>;

/** Each scale also changes in lightness, so its steps are told apart without relying on the hue. */
export const OCCUPIED_SCALE: Scale = { 0: '#FDE68A', 1: '#F59E0B', 2: '#C2410C' };
export const REST_COLORS: Record<RestStage, string> = {
	NEW: '#F1F5F0',
	RECOVERING: '#86C67C',
	READY: '#047857',
	PAST: '#7C3AED'
};
export const LOAD_SCALE: Scale = { 0: '#BFDBFE', 1: '#60A5FA', 2: '#1D4ED8' };
/** Told apart also in lightness and without red-green; the crop keeps its color in the rest layer. */
export const USE_COLORS: Record<PaddockLandUse, string> = {
	FORAGE: '#15803D',
	NATURAL: '#A7F3D0',
	// Straw yellow: a brown would be taken for the bare soil of the photo.
	STUBBLE: '#FACC15',
	CROP: '#0EA5E9'
};
/** A pen is always in use: days in it say nothing, so it has no scale. */
export const PEN_COLOR = '#CBD5E1';

/** What the map needs to know of a paddock to paint and label it: today's, or the one kept in an answer. */
export type PaddockMapState = Pick<
	PaddockOccupancy,
	| 'kind'
	| 'isOccupied'
	| 'daysOccupied'
	| 'daysResting'
	| 'restTargetDays'
	| 'effectiveRestTargetDays'
	| 'heads'
	| 'headsPerHa'
> &
	Partial<Pick<PaddockOccupancy, 'currentCover' | 'waterlogging'>>;

export interface PaddockPaint {
	color: string;
	opacity: number;
}

/** Still clickable, but the photo shows through: there is nothing to tell. */
const UNPAINTED: PaddockPaint = { color: '#FFFFFF', opacity: 0.04 };
const FILL_OPACITY = 0.55;

const filled = (color: string): PaddockPaint => ({ color, opacity: FILL_OPACITY });

/** Fill of a paddock in the chosen layer; an archived one (not in the occupancy) keeps its grey. */
export function paintOf(paddock: PaddockMapState | undefined, layer: PaddockMapLayer): PaddockPaint {
	if (!paddock) return { color: BOUNDARY_COLORS.inactive, opacity: 0.12 };

	if (layer === 'load') {
		return paddock.kind === 'PEN' || paddock.headsPerHa === null
			? UNPAINTED
			: filled(LOAD_SCALE[loadStep(paddock.headsPerHa)]);
	}

	if (layer === 'use') return paddock.currentCover ? filled(USE_COLORS[paddock.currentCover.landUse]) : UNPAINTED;

	if (paddock.kind === 'PEN') return { color: PEN_COLOR, opacity: paddock.isOccupied ? FILL_OPACITY : 0.2 };

	if (paddock.isOccupied) return filled(OCCUPIED_SCALE[occupiedStep(paddock.daysOccupied ?? 0)]);

	if (standingCrop(paddock)) return filled(USE_COLORS.CROP);

	if (paddock.daysResting === null || paddock.effectiveRestTargetDays === null) return UNPAINTED;

	return filled(REST_COLORS[restStage(paddock.daysResting, paddock.effectiveRestTargetDays)]);
}

const heads = (paddock: PaddockMapState) => `${paddock.heads.toLocaleString('es-AR')} cab.`;

/** Second line of a paddock's label on the map. */
export function pillLine(paddock: PaddockMapState | undefined, layer: PaddockMapLayer): string {
	if (!paddock) return 'Archivado';

	if (layer === 'use') {
		if (paddock.kind === 'PEN') return 'Corral';

		return paddock.currentCover ? coverLabel(paddock.currentCover, true) : 'Sin uso cargado';
	}

	if (!paddock.isOccupied) return layer === 'load' || paddock.kind === 'PEN' ? 'Vacío' : restShortLabel(paddock);

	if (paddock.kind === 'PEN') return heads(paddock);

	if (layer === 'load') {
		return paddock.headsPerHa === null
			? 'Sin superficie declarada'
			: `${paddock.headsPerHa.toLocaleString('es-AR')} cab/ha`;
	}

	const days = paddock.daysOccupied ?? 0;

	return `${heads(paddock)} · ${days === 0 ? sinceLabel(0) : `${days} d`}`;
}

/** The same line where the whole one does not fit: the use without its plants. */
export function shortPillLine(paddock: PaddockMapState | undefined, layer: PaddockMapLayer): string {
	return layer === 'use' && paddock?.kind === 'PASTURE' && paddock.currentCover
		? LAND_USE_SHORT_LABEL[paddock.currentCover.landUse]
		: pillLine(paddock, layer);
}
