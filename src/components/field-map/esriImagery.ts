/**
 * Esri satellite imagery for MapLibre, through the ArcGIS Basemap Styles service (v2).
 *
 * Only the style URL depends on Esri: paddock outlines will live in our own database, so the
 * imagery provider can be swapped without touching them.
 */

const STYLES_BASE_URL = 'https://basemapstyles-api.arcgis.com/arcgis/rest/services/styles/v2/styles';

/** Satellite photo plus roads and place names, which help to find the field from above. */
const IMAGERY_STYLE = 'arcgis/imagery';

/** Esri's terms ask for this credit next to the data sources the style already declares. */
export const ESRI_POWERED_BY =
	'Powered by <a href="https://www.esri.com/" target="_blank" rel="noopener noreferrer">Esri</a>';

/** The public (referrer-restricted) key from `.env.local`, or null when it was not configured. */
export function getEsriApiKey(): string | null {
	const key = import.meta.env.VITE_API_KEY_ARCGIS;

	return typeof key === 'string' && key.trim() !== '' ? key.trim() : null;
}

/** Style URL for the imagery basemap, with labels in Spanish. */
export function buildEsriImageryStyleUrl(apiKey: string, language = 'es'): string {
	const params = new URLSearchParams({ token: apiKey, language });

	return `${STYLES_BASE_URL}/${IMAGERY_STYLE}?${params.toString()}`;
}
