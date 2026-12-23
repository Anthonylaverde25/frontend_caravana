import type { PaddockEnvironmentCode } from '@/core/paddocks/domain/entities/PaddockEnvironment';
import type { EnvironmentPart } from '@/core/paddocks/domain/rules/paddockEnvironmentRules';

export const PROFILE_WIDTH = 392;
const PROFILE_HEIGHT = 84;
/** A single kind has no relief to draw: a band is enough. */
const BAND_HEIGHT = 24;

/** Told apart also in lightness; what is left unclassified takes the grey. */
const LAND: Record<PaddockEnvironmentCode, { color: string; top: number }> = {
	UPLAND: { color: '#C99A4B', top: 10 },
	MIDSLOPE: { color: '#A3B565', top: 34 },
	LOWLAND: { color: '#4F8F7B', top: 58 },
	SWEET_LOWLAND: { color: '#2F7F9E', top: 58 },
	SALINE_LOWLAND: { color: '#93A4C0', top: 62 }
};
const UNCLASSIFIED = { color: '#CBD5E1', top: 70 };

const landOf = ({ code }: EnvironmentPart) => (code === null ? UNCLASSIFIED : LAND[code]);

export const landColor = (part: EnvironmentPart): string => landOf(part).color;

/** Every part has its hectares: only then the widths mean something. */
export const isToScale = (parts: EnvironmentPart[]): boolean =>
	parts.length === 1 || parts.every((part) => part.hectares !== null);

/** Where the drawing starts: nothing is left empty over the highest land. */
export const profileTop = (parts: EnvironmentPart[]): number =>
	parts.length === 1 ? PROFILE_HEIGHT - BAND_HEIGHT : Math.min(...parts.map((part) => landOf(part).top));

export const profileHeight = (parts: EnvironmentPart[]): number => PROFILE_HEIGHT - profileTop(parts);

/** The land seen from the side: a step per kind, as wide as its hectares, that slopes down to the next. */
export function profilePaths(parts: EnvironmentPart[]): { color: string; d: string }[] {
	const scaled = isToScale(parts);
	const sizes = parts.map((part) => (scaled ? (part.hectares ?? 1) : 1));
	const total = sizes.reduce((sum, size) => sum + size, 0);
	let left = 0;

	return parts.map((part, index) => {
		const { color } = landOf(part);
		const top = parts.length === 1 ? profileTop(parts) : landOf(part).top;
		const right = left + (sizes[index] / total) * PROFILE_WIDTH;
		const next = parts[index + 1];
		const end = next ? landOf(next).top : top;
		// The slope takes the last part of the step, never more than half of it.
		const slope = right - Math.min(36, (right - left) / 2);
		const middle = (slope + right) / 2;
		const d = `M${left} ${PROFILE_HEIGHT}V${top}H${slope}C${middle} ${top} ${middle} ${end} ${right} ${end}V${PROFILE_HEIGHT}Z`;

		left = right;

		return { color, d };
	});
}
