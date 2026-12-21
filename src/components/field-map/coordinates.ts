type LngLat = [number, number];

const NUMBER = /^-?\d+(?:[.,]\d+)?$/;

/** The two numbers of the text: split by ";", spaces or ", ", or by a bare comma between dotted decimals. */
function splitPair(text: string): string[] {
	const parts = text.split(/\s*;\s*|,\s+|\s+/).filter(Boolean);

	if (parts.length !== 1) return parts;

	// "-37.764,-58.2985": a single comma can only separate when the decimals use dots.
	return text.includes('.') && text.split(',').length === 2 ? text.split(',') : parts;
}

/**
 * Reads coordinates as Google Maps copies them, latitude first ("-37.7640, -58.2985"), also with
 * decimal commas ("-37,7640; -58,2985"). Returns [lng, lat] for the map, or null when the text is not
 * two valid numbers: "-37,7" is one number, never a latitude and a longitude.
 */
export function parseLatLng(text: string): LngLat | null {
	const parts = splitPair(text.trim());

	if (parts.length !== 2 || !parts.every((p) => NUMBER.test(p))) return null;

	const [lat, lng] = parts.map((p) => Number(p.replace(',', '.')));

	return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lng, lat] : null;
}
