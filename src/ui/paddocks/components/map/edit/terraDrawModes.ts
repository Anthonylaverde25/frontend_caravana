import { TerraDrawPolygonMode, TerraDrawSelectMode, ValidateNotSelfIntersecting } from 'terra-draw';

const WHITE = '#ffffff';
const ACCENT = '#38bdf8';

/**
 * Drawing an outline point by point. Every corner shows as a dot; once it can close, the first and
 * the last corner grow, since clicking either one closes it. Enter closes, Escape drops the points.
 */
export function createPolygonMode(): TerraDrawPolygonMode {
	return new TerraDrawPolygonMode({
		showCoordinatePoints: true,
		validation: (feature) => ValidateNotSelfIntersecting(feature),
		keyEvents: { cancel: 'Escape', finish: 'Enter' },
		styles: {
			fillColor: WHITE,
			fillOpacity: 0.2,
			outlineColor: WHITE,
			outlineWidth: 2,
			coordinatePointColor: WHITE,
			coordinatePointWidth: 5,
			coordinatePointOutlineColor: ACCENT,
			coordinatePointOutlineWidth: 2,
			closingPointColor: ACCENT,
			closingPointWidth: 9,
			closingPointOutlineColor: WHITE,
			closingPointOutlineWidth: 3
		}
	});
}

/** Adjusting a closed outline: drag a point, the midpoint of a side adds one, right click removes one. */
export function createSelectMode(): TerraDrawSelectMode {
	return new TerraDrawSelectMode({
		allowManualDeselection: false,
		flags: {
			polygon: {
				feature: {
					draggable: false,
					validation: (feature) => ValidateNotSelfIntersecting(feature),
					coordinates: { draggable: true, midpoints: true, deletable: true }
				}
			}
		},
		styles: {
			selectedPolygonColor: WHITE,
			selectedPolygonFillOpacity: 0.2,
			selectedPolygonOutlineColor: WHITE,
			selectedPolygonOutlineWidth: 2,
			selectionPointColor: ACCENT,
			selectionPointWidth: 6,
			selectionPointOutlineColor: WHITE,
			selectionPointOutlineWidth: 2,
			midPointColor: WHITE,
			midPointOutlineColor: ACCENT
		}
	});
}

/** Terra Draw keeps closing a polygon private; the "Terminar contorno" button needs it (pinned 1.41). */
export function closePolygon(mode: TerraDrawPolygonMode): void {
	(mode as unknown as { close: () => void }).close();
}
