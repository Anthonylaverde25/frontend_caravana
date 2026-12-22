import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import {
	loadStep,
	occupiedStep,
	restProgressLabel,
	restStep,
	ScaleStep
} from '@/core/paddocks/domain/rules/paddockMapRules';
import { daysLabel, sinceLabel } from '@/core/paddocks/domain/rules/paddockRules';
import { BOUNDARY_COLORS } from '../boundaryLayerStyle';

/** What the fill of the outlines tells. */
export type PaddockMapLayer = 'occupancy' | 'load';

type Scale = Record<ScaleStep, string>;

/** Each scale also changes in lightness, so its steps are told apart without relying on the hue. */
export const OCCUPIED_SCALE: Scale = { 0: '#FDE68A', 1: '#F59E0B', 2: '#C2410C' };
export const REST_SCALE: Scale = { 0: '#A7F3D0', 1: '#34D399', 2: '#047857' };
export const LOAD_SCALE: Scale = { 0: '#BFDBFE', 1: '#60A5FA', 2: '#1D4ED8' };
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
>;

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

	if (paddock.kind === 'PEN') return { color: PEN_COLOR, opacity: paddock.isOccupied ? FILL_OPACITY : 0.2 };

	if (paddock.isOccupied) return filled(OCCUPIED_SCALE[occupiedStep(paddock.daysOccupied ?? 0)]);

	if (paddock.daysResting === null || paddock.effectiveRestTargetDays === null) return UNPAINTED;

	return filled(REST_SCALE[restStep(paddock.daysResting, paddock.effectiveRestTargetDays)]);
}

const heads = (paddock: PaddockMapState) => `${paddock.heads.toLocaleString('es-AR')} cab.`;

/** Second line of a paddock's label on the map. */
export function pillLine(paddock: PaddockMapState | undefined, layer: PaddockMapLayer): string {
	if (!paddock) return 'Archivado';

	if (!paddock.isOccupied) return layer === 'load' || paddock.kind === 'PEN' ? 'Vacío' : restProgressLabel(paddock);

	if (paddock.kind === 'PEN') return heads(paddock);

	if (layer === 'load') {
		return paddock.headsPerHa === null
			? 'Sin superficie declarada'
			: `${paddock.headsPerHa.toLocaleString('es-AR')} cab/ha`;
	}

	const days = paddock.daysOccupied ?? 0;

	return `${heads(paddock)} · ${days === 0 ? sinceLabel(0) : daysLabel(days)}`;
}
