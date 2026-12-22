import { useEffect, useMemo } from 'react';
import type { GeoJSONSource, MapLayerMouseEvent } from 'maplibre-gl';
import { PaddockBoundary } from '@/core/paddocks/domain/entities/PaddockBoundary';
import { useFieldMap } from '@/components/field-map/fieldMapContext';
import {
	BOUNDARY_COLORS,
	BOUNDARY_LABEL_SOURCE,
	BOUNDARY_LAYERS,
	BOUNDARY_SOURCE,
	fillColor,
	fillOpacity,
	labelFont,
	lineColor
} from './boundaryLayerStyle';

interface PaddockBoundariesLayerProps {
	boundaries: PaddockBoundary[];
	selectedPaddockId: number | null;
	/** Fill of each outline by paddock id, when the map tells a state; without it, by kind and with its name. */
	paints?: Map<number, { color: string; opacity: number }>;
	/** Outline left out while it is being redrawn, so it does not show twice. */
	hiddenPaddockId?: number | null;
	/** Click on an outline; omitted while drawing, so clicks only place points. */
	onSelect?: (paddockId: number) => void;
}

/** Fill, border and name of every outline (RF3, MP9). Renders nothing of its own: it paints the map. */
export default function PaddockBoundariesLayer({
	boundaries,
	selectedPaddockId,
	paints,
	hiddenPaddockId = null,
	onSelect
}: PaddockBoundariesLayerProps) {
	const map = useFieldMap();

	const data = useMemo<GeoJSON.FeatureCollection>(
		() => ({
			type: 'FeatureCollection',
			features: boundaries
				.filter((b) => b.paddockId !== hiddenPaddockId)
				.map((b) => ({
					type: 'Feature',
					id: b.paddockId,
					geometry: { type: 'Polygon', coordinates: [b.ring] },
					properties: {
						paddock_id: b.paddockId,
						name: b.name,
						kind: b.kind,
						is_active: b.isActive,
						selected: b.paddockId === selectedPaddockId,
						...(paints?.has(b.paddockId) && {
							fill: paints.get(b.paddockId)?.color,
							fill_opacity: paints.get(b.paddockId)?.opacity
						})
					}
				}))
		}),
		[boundaries, hiddenPaddockId, selectedPaddockId, paints]
	);
	const labels = useMemo<GeoJSON.FeatureCollection>(
		() => ({
			type: 'FeatureCollection',
			features: boundaries
				.filter((b) => !paints && b.paddockId !== hiddenPaddockId)
				.map((b) => ({
					type: 'Feature',
					geometry: { type: 'Point', coordinates: b.centroid },
					properties: { name: b.name }
				}))
		}),
		[boundaries, hiddenPaddockId, paints]
	);

	// Source and layers, once per map.
	useEffect(() => {
		if (!map) return undefined;

		map.addSource(BOUNDARY_SOURCE, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
		map.addSource(BOUNDARY_LABEL_SOURCE, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
		map.addLayer({
			id: BOUNDARY_LAYERS.fill,
			type: 'fill',
			source: BOUNDARY_SOURCE,
			paint: { 'fill-color': fillColor, 'fill-opacity': fillOpacity }
		});
		map.addLayer({
			id: BOUNDARY_LAYERS.line,
			type: 'line',
			source: BOUNDARY_SOURCE,
			filter: ['get', 'is_active'],
			paint: { 'line-color': lineColor, 'line-width': 2 }
		});
		map.addLayer({
			id: BOUNDARY_LAYERS.inactiveLine,
			type: 'line',
			source: BOUNDARY_SOURCE,
			filter: ['!', ['get', 'is_active']],
			paint: { 'line-color': BOUNDARY_COLORS.inactive, 'line-width': 2, 'line-dasharray': [2, 2] }
		});
		map.addLayer({
			id: BOUNDARY_LAYERS.selectedLine,
			type: 'line',
			source: BOUNDARY_SOURCE,
			filter: ['get', 'selected'],
			paint: { 'line-color': BOUNDARY_COLORS.selected, 'line-width': 4 }
		});

		const font = labelFont(map);

		if (font) {
			map.addLayer({
				id: BOUNDARY_LAYERS.label,
				type: 'symbol',
				source: BOUNDARY_LABEL_SOURCE,
				layout: {
					'text-field': ['get', 'name'],
					'text-font': font,
					'text-size': 13,
					'text-allow-overlap': false
				},
				paint: { 'text-color': '#ffffff', 'text-halo-color': 'rgba(0, 0, 0, 0.75)', 'text-halo-width': 1.5 }
			});
		}

		return () => {
			try {
				Object.values(BOUNDARY_LAYERS).forEach((id) => map.getLayer(id) && map.removeLayer(id));

				[BOUNDARY_SOURCE, BOUNDARY_LABEL_SOURCE].forEach((id) => map.getSource(id) && map.removeSource(id));
			} catch {
				// The map was already removed with the whole screen: nothing left to clean.
			}
		};
	}, [map]);

	useEffect(() => {
		(map?.getSource(BOUNDARY_SOURCE) as GeoJSONSource | undefined)?.setData(data);
		(map?.getSource(BOUNDARY_LABEL_SOURCE) as GeoJSONSource | undefined)?.setData(labels);
	}, [map, data, labels]);

	useEffect(() => {
		if (!map || !onSelect) return undefined;

		const click = (event: MapLayerMouseEvent) => {
			const id = event.features?.[0]?.properties?.paddock_id;

			if (typeof id === 'number') onSelect(id);
		};
		const pointer = () => (map.getCanvas().style.cursor = 'pointer');
		const plain = () => (map.getCanvas().style.cursor = '');

		map.on('click', BOUNDARY_LAYERS.fill, click);
		map.on('mouseenter', BOUNDARY_LAYERS.fill, pointer);
		map.on('mouseleave', BOUNDARY_LAYERS.fill, plain);

		return () => {
			map.off('click', BOUNDARY_LAYERS.fill, click);
			map.off('mouseenter', BOUNDARY_LAYERS.fill, pointer);
			map.off('mouseleave', BOUNDARY_LAYERS.fill, plain);
			plain();
		};
	}, [map, onSelect]);

	return null;
}
