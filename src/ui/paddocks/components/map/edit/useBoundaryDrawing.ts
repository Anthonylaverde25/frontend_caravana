import { useCallback, useEffect, useRef, useState } from 'react';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { TerraDraw, TerraDrawPolygonMode } from 'terra-draw';
import { TerraDrawMapLibreGLAdapter } from 'terra-draw-maplibre-gl-adapter';
import { GeoRing } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { ringAreaHa } from '@/core/paddocks/domain/rules/boundaryGeometry';
import { closePolygon, createPolygonMode, createSelectMode } from './terraDrawModes';
import { useDrawingShortcuts } from './useDrawingShortcuts';

/** idle: nothing on the map · drawing: placing points · editing: a closed outline, points movable. */
export type DrawingPhase = 'idle' | 'drawing' | 'editing';

/** The outline still open: corners placed, and hectares up to where the pointer is. */
export interface DrawingDraft {
	points: number;
	ha: number | null;
}

/** Corners an outline needs before it can close. */
export const MIN_POINTS = 3;

const EMPTY_DRAFT: DrawingDraft = { points: 0, ha: null };

/**
 * The Terra Draw cycle of the edit mode: draw a new outline point by point, or move the points of
 * the current one. Only one outline lives on the map at a time. `ring` is the closed outline (null
 * while it is still open), `draft` the open one, and `changed` says whether it differs from what was
 * loaded. Each adjustment of a closed outline can be undone, back to how it was closed or loaded.
 */
export function useBoundaryDrawing(map: MapLibreMap | null) {
	const drawRef = useRef<TerraDraw | null>(null);
	const polygonRef = useRef<TerraDrawPolygonMode | null>(null);
	const historyRef = useRef<GeoRing[]>([]);
	const lastRingRef = useRef<GeoRing | null>(null);
	const [phase, setPhase] = useState<DrawingPhase>('idle');
	const [ring, setRing] = useState<GeoRing | null>(null);
	const [draft, setDraft] = useState<DrawingDraft>(EMPTY_DRAFT);
	const [undoCount, setUndoCount] = useState(0);
	const [changed, setChanged] = useState(false);

	const readRing = useCallback((): GeoRing | null => {
		const feature = drawRef.current
			?.getSnapshot()
			.find((f) => f.geometry.type === 'Polygon' && !f.properties.currentlyDrawing);

		return feature ? ((feature.geometry as GeoJSON.Polygon).coordinates[0] as GeoRing) : null;
	}, []);

	const readDraft = useCallback((): DrawingDraft => {
		const feature = drawRef.current?.getSnapshot().find((f) => f.properties.currentlyDrawing);

		if (!feature || feature.geometry.type !== 'Polygon') return EMPTY_DRAFT;

		const points = Number(feature.properties.committedCoordinateCount ?? 0);
		// With two corners placed, the pointer closes a triangle: its hectares are already a guide.
		const ha = points >= MIN_POINTS - 1 ? ringAreaHa(feature.geometry.coordinates[0] as GeoRing) : null;

		return { points, ha };
	}, []);

	const resetHistory = useCallback((current: GeoRing | null) => {
		historyRef.current = [];
		lastRingRef.current = current;
		setUndoCount(0);
	}, []);

	/** Puts a closed outline on the map with its points ready to move. */
	const load = useCallback((current: GeoRing) => {
		const draw = drawRef.current;

		if (!draw) return;

		const id = crypto.randomUUID();

		draw.clear();
		draw.addFeatures([
			{
				id,
				type: 'Feature',
				geometry: { type: 'Polygon', coordinates: [current] },
				properties: { mode: 'polygon' }
			}
		]);
		draw.setMode('select');
		draw.selectFeature(id);
		setPhase('editing');
		setRing(current);
	}, []);

	useEffect(() => {
		if (!map) return undefined;

		const polygon = createPolygonMode();
		const draw = new TerraDraw({
			adapter: new TerraDrawMapLibreGLAdapter({ map }),
			modes: [polygon, createSelectMode()]
		});

		draw.start();
		drawRef.current = draw;
		polygonRef.current = polygon;

		draw.on('change', (_ids, type) => {
			// Selection and hover only restyle: the outline is the same.
			if (type === 'styling') return;

			if (draw.getMode() === 'polygon') setDraft(readDraft());
			else setRing(readRing());

			setChanged(true);
		});
		draw.on('finish', (id) => {
			const closed = readRing();

			if (draw.getMode() === 'polygon') {
				// Closing the polygon moves straight to adjusting its points.
				draw.setMode('select');
				draw.selectFeature(id);
				setPhase('editing');
				setDraft(EMPTY_DRAFT);
				setRing(closed);
				resetHistory(closed);
				return;
			}

			// A point moved, added or removed: the outline before it is one undo away.
			if (lastRingRef.current) historyRef.current.push(lastRingRef.current);

			lastRingRef.current = closed;
			setUndoCount(historyRef.current.length);
		});

		return () => {
			drawRef.current = null;
			polygonRef.current = null;
			try {
				draw.stop();
			} catch {
				// The map was already removed with the whole screen.
			}
		};
	}, [map, readRing, readDraft, resetHistory]);

	/** Discards whatever is on the map. */
	const clear = useCallback(() => {
		const draw = drawRef.current;

		if (draw?.enabled) {
			draw.clear();
			draw.setMode('static');
		}

		setPhase('idle');
		setRing(null);
		setDraft(EMPTY_DRAFT);
		resetHistory(null);
		setChanged(false);
	}, [resetHistory]);

	/** A new outline from scratch: each click places a point. */
	const startDrawing = useCallback(() => {
		const draw = drawRef.current;

		if (!draw) return;

		draw.clear();
		draw.setMode('polygon');
		setPhase('drawing');
		setRing(null);
		setDraft(EMPTY_DRAFT);
		resetHistory(null);
		setChanged(true);
	}, [resetHistory]);

	/** Loads the saved outline of the paddock. */
	const editRing = useCallback(
		(current: GeoRing) => {
			load(current);
			resetHistory(current);
			setChanged(false);
		},
		[load, resetHistory]
	);

	/** Drops the last corner placed while drawing. */
	const undoPoint = useCallback(() => polygonRef.current?.undo(), []);

	/** Closes the open outline; false while it has fewer corners than a polygon needs. */
	const finishOutline = useCallback((): boolean => {
		if (!polygonRef.current || draft.points < MIN_POINTS) return false;

		closePolygon(polygonRef.current);
		return true;
	}, [draft.points]);

	/** Brings back the closed outline as it was before its last adjustment. */
	const undoEdit = useCallback(() => {
		const previous = historyRef.current.pop();

		if (!previous) return;

		lastRingRef.current = previous;
		setUndoCount(historyRef.current.length);
		load(previous);
		setChanged(true);
	}, [load]);

	useDrawingShortcuts(phase, { undoPoint, undoEdit, finishOutline });

	return {
		ready: !!map,
		phase,
		ring,
		draft,
		canUndoEdit: undoCount > 0,
		changed,
		clear,
		startDrawing,
		editRing,
		undoPoint,
		finishOutline,
		undoEdit
	};
}
