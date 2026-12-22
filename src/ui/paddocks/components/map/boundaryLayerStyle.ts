import type { ExpressionSpecification, Map as MapLibreMap } from 'maplibre-gl';

/**
 * Colors of the outlines (DI9): pasture green, pen amber, archived paddock grey and dashed (MP9),
 * the chosen one with a white border. Bright tones, since they sit over a dark satellite photo.
 */
export const BOUNDARY_COLORS = {
	pasture: '#4ade80',
	pen: '#fbbf24',
	inactive: '#cbd5e1',
	selected: '#ffffff'
} as const;

export const BOUNDARY_SOURCE = 'paddock-boundaries';
/** One point per outline for its name: a polygon label repeats on every map tile the polygon crosses. */
export const BOUNDARY_LABEL_SOURCE = 'paddock-boundary-labels';

export const BOUNDARY_LAYERS = {
	fill: 'paddock-boundaries-fill',
	line: 'paddock-boundaries-line',
	inactiveLine: 'paddock-boundaries-line-inactive',
	selectedLine: 'paddock-boundaries-line-selected',
	label: 'paddock-boundaries-label'
} as const;

/** Color by kind and state, read from the feature's properties. */
export const kindColor: ExpressionSpecification = [
	'case',
	['!', ['get', 'is_active']],
	BOUNDARY_COLORS.inactive,
	['==', ['get', 'kind'], 'PEN'],
	BOUNDARY_COLORS.pen,
	BOUNDARY_COLORS.pasture
];

/** The fill the view mode chose for the outline, or its kind's color while editing. */
export const fillColor: ExpressionSpecification = ['coalesce', ['get', 'fill'], kindColor];
export const fillOpacity: ExpressionSpecification = [
	'coalesce',
	['get', 'fill_opacity'],
	['case', ['get', 'selected'], 0.35, 0.18]
];
/** Painted outlines share a white border: their color already belongs to the fill. */
export const lineColor: ExpressionSpecification = ['case', ['has', 'fill'], BOUNDARY_COLORS.selected, kindColor];

/** The font of the base style's own labels: our names use the glyphs the style already serves. */
export function labelFont(map: MapLibreMap): string[] | null {
	for (const layer of map.getStyle().layers) {
		const font = layer.type === 'symbol' ? layer.layout?.['text-font'] : undefined;

		if (Array.isArray(font) && font.every((f) => typeof f === 'string')) {
			return [font[0] as string];
		}
	}

	return null;
}
