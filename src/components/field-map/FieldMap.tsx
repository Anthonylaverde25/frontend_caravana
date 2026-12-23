import { ReactNode, useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { Map as MapLibreMap, NavigationControl, ScaleControl, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// The worker bundle is self-contained. It is loaded as text and served from a Blob because Vite's dev
// server injects its HMR client (which uses `window`) into any worker URL it serves, breaking it.
import maplibreWorkerSource from 'maplibre-gl/dist/maplibre-gl-worker.mjs?raw';
import { buildEsriImageryStyleUrl, ESRI_POWERED_BY, getEsriApiKey } from './esriImagery';
import FieldMapUnavailable, { FieldMapFailure } from './FieldMapUnavailable';
import { FieldMapContext } from './fieldMapContext';
import { useLabelsVisibility } from './useLabelsVisibility';

setWorkerUrl(URL.createObjectURL(new Blob([maplibreWorkerSource], { type: 'text/javascript' })));

/** HTTP statuses Esri answers when the key expired, was revoked or the referrer is not allowed. */
const AUTH_STATUSES = new Set([401, 403, 498, 499]);

export interface FieldMapProps {
	/** Initial center as [longitude, latitude]. */
	center: [number, number];
	zoom?: number;
	height?: number | string;
	/** Roads and place names over the photo (MP6). */
	labels?: boolean;
	/** Edge to edge in its container, without rounded corners. */
	square?: boolean;
	/** Zoom buttons in the bottom corner, above the credits, instead of the top one. */
	controlsBelow?: boolean;
	/** Layers and controls that use the map through useFieldMap(). */
	children?: ReactNode;
}

/**
 * Shared satellite map (MapLibre over Esri imagery). Loaded on demand by the screens that use it,
 * so nobody downloads the map engine unless they open a map.
 */
export default function FieldMap({
	center,
	zoom = 14,
	height = 520,
	labels = true,
	square = false,
	controlsBelow = false,
	children
}: FieldMapProps) {
	const containerRef = useRef<HTMLDivElement | null>(null);
	const apiKey = getEsriApiKey();
	const [failure, setFailure] = useState<FieldMapFailure | null>(apiKey ? null : 'missing-key');
	const [readyMap, setReadyMap] = useState<MapLibreMap | null>(null);
	const [referenceLayerIds, setReferenceLayerIds] = useState<string[]>([]);
	const [lng, lat] = center;

	useLabelsVisibility(readyMap, referenceLayerIds, labels);

	useEffect(() => {
		const container = containerRef.current;

		if (!container || !apiKey) return undefined;

		let map: MapLibreMap;

		try {
			map = new MapLibreMap({
				container,
				style: buildEsriImageryStyleUrl(apiKey),
				center: [lng, lat],
				zoom,
				maxZoom: 19,
				attributionControl: {
					compact: true,
					customAttribution: ESRI_POWERED_BY
				}
			});
		} catch {
			// The constructor throws when WebGL is not available.
			setFailure('unsupported');
			return undefined;
		}

		map.addControl(new NavigationControl({ visualizePitch: false }), controlsBelow ? 'bottom-right' : 'top-right');
		map.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left');

		let loaded = false;
		map.on('load', () => {
			loaded = true;
			// Read before any layer of ours is added: what is not the photo is roads and names.
			setReferenceLayerIds(
				map
					.getStyle()
					.layers.filter((layer) => layer.type !== 'raster')
					.map((layer) => layer.id)
			);
			setReadyMap(map);
		});
		map.on('error', (event) => {
			const status = (event.error as { status?: number } | undefined)?.status;

			if (status !== undefined && AUTH_STATUSES.has(status)) {
				setFailure('unauthorized');
			} else if (!loaded) {
				// A failed tile after the style loaded is transient; a failed style is not.
				setFailure('unreachable');
			}
		});

		// The map only tracks window resizes; the paddocks sidebar can also change its width.
		const observer = new ResizeObserver(() => map.resize());
		observer.observe(container);

		return () => {
			observer.disconnect();
			setReadyMap(null);
			map.remove();
		};
	}, [apiKey, lng, lat, zoom, controlsBelow]);

	return (
		<Box
			sx={{
				position: 'relative',
				width: '100%',
				height,
				overflow: 'hidden',
				borderRadius: square ? 0 : '8px'
			}}
		>
			<Box
				ref={containerRef}
				// MapLibre forces `position: relative` on its container, so the size has to be explicit.
				sx={{
					width: '100%',
					height: '100%',
					// Not `visibility`: MapLibre's controls set their own and would still show through.
					display: failure ? 'none' : 'block'
				}}
			/>
			{failure && <FieldMapUnavailable reason={failure} />}
			{!failure && <FieldMapContext.Provider value={readyMap}>{children}</FieldMapContext.Provider>}
		</Box>
	);
}
