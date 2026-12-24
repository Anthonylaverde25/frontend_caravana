import type { PaddockEnvironment, PaddockEnvironmentCode } from '../entities/PaddockEnvironment';
import { formatHa, joinWords } from './paddockRules';

/** From the highest land to the lowest, the order the API answers in. */
export const PADDOCK_ENVIRONMENTS: PaddockEnvironmentCode[] = [
	'UPLAND',
	'MIDSLOPE',
	'LOWLAND',
	'SWEET_LOWLAND',
	'SALINE_LOWLAND'
];

export const ENVIRONMENT_LABEL: Record<PaddockEnvironmentCode, string> = {
	UPLAND: 'Loma',
	MIDSLOPE: 'Media loma',
	LOWLAND: 'Bajo',
	SWEET_LOWLAND: 'Bajo dulce',
	SALINE_LOWLAND: 'Bajo salino o alcalino'
};

export const ENVIRONMENT_HELP: Record<PaddockEnvironmentCode, string> = {
	UPLAND: 'Parte alta, no se encharca.',
	MIDSLOPE: 'Intermedia, se encharca poco.',
	LOWLAND: 'Si no sabés si tiene sal.',
	SWEET_LOWLAND: 'Se inunda, sin sal en la superficie.',
	SALINE_LOWLAND: 'Se encharca y tiene sales o sodio.'
};

/** Hectares as an operator types them ("60", "12,5", "1.200,5"), to the cent the system keeps; null when they are not above zero. */
export function parseHectares(text: string): number | null {
	const raw = text.trim();
	const plain = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw;

	if (!/^\d+(\.\d*)?$|^\.\d+$/.test(plain)) return null;

	const value = Math.round(Number(plain) * 100) / 100;

	return value > 0 ? value : null;
}

/** "67 %" of the declared surface; null when either is missing. */
export function shareOfPaddock(hectares: number | null, declaredHa: string | null): string | null {
	const declared = Number(declaredHa ?? 0);

	if (hectares === null || !(declared > 0)) return null;

	const pct = (hectares / declared) * 100;

	return pct < 1 ? '< 1 %' : `${Math.round(pct)} %`;
}

export interface EnvironmentBalance {
	/** Declared hectares no kind of land accounts for. */
	unclassified: number;
	/** Hectares the kinds of land add up to beyond the declared ones. */
	excess: number;
}

/**
 * What the kinds of land add up to against the declared surface. A kind without hectares makes what
 * is left unknown, though the known ones may already exceed it. Null when there is nothing to say.
 */
export function environmentBalance(hectares: (number | null)[], declaredHa: string | null): EnvironmentBalance | null {
	const declared = Number(declaredHa ?? 0);

	if (!(declared > 0) || hectares.length === 0) return null;

	const known = hectares.reduce<number>((total, ha) => total + (ha ?? 0), 0);
	const gap = Math.round((declared - known) * 100) / 100;

	if (gap < 0) return { unclassified: 0, excess: -gap };

	return gap > 0 && hectares.every((ha) => ha !== null) ? { unclassified: gap, excess: 0 } : null;
}

/** One kind of land told in parts: its name, its hectares and its share of the paddock. */
export interface EnvironmentPart {
	/** Null for what is left of the declared surface, that no kind of land accounts for. */
	code: PaddockEnvironmentCode | null;
	label: string;
	hectares: number | null;
	area: string | null;
	share: string | null;
}

/** Each kind of land, highest first, and what is left unclassified; empty when none was declared. */
export function environmentBreakdown(paddock: {
	environments: PaddockEnvironment[];
	areaHa: string | null;
}): EnvironmentPart[] {
	const hectares = paddock.environments.map((e) => (e.areaHa === null ? null : Number(e.areaHa)));
	const left = environmentBalance(hectares, paddock.areaHa)?.unclassified ?? 0;
	const parts = paddock.environments.map((e, index) => ({
		code: e.environment,
		label: e.label,
		hectares: hectares[index],
		area: formatHa(e.areaHa),
		share: shareOfPaddock(hectares[index], paddock.areaHa)
	}));

	return left > 0
		? [
				...parts,
				{
					code: null,
					label: 'Sin clasificar',
					hectares: left,
					area: formatHa(String(left)),
					share: shareOfPaddock(left, paddock.areaHa)
				}
			]
		: parts;
}

/** The same in one line each: "Loma 60 ha (67 %)", "Loma" without hectares, "10 ha sin clasificar". */
export function environmentLines(paddock: { environments: PaddockEnvironment[]; areaHa: string | null }): string[] {
	return environmentBreakdown(paddock).map(({ code, label, area, share }) => {
		if (code === null) return `${area} sin clasificar`;

		return [label, area, share && `(${share})`].filter(Boolean).join(' ');
	});
}

const LOW_LAND: (PaddockEnvironmentCode | null)[] = ['LOWLAND', 'SWEET_LOWLAND', 'SALINE_LOWLAND'];

/** The land in a few words: "Todo es bajo", "Loma en su mayor parte", or its kinds one after the other. */
export function environmentTitle(parts: EnvironmentPart[]): string {
	const kinds = parts.filter((part) => part.code !== null);

	if (parts.length > 1 && parts.every((part) => LOW_LAND.includes(part.code))) return 'Todo es bajo';

	if (kinds.length === 1) return kinds[0].label;

	const total = parts.reduce((sum, part) => sum + (part.hectares ?? 0), 0);
	const main = kinds.find((part) => (part.hectares ?? 0) > total / 2);

	if (main && parts.every((part) => part.hectares !== null)) return `${main.label} en su mayor parte`;

	const [first, ...rest] = kinds.map((part) => part.label);

	return joinWords([first, ...rest.map((label) => label.toLocaleLowerCase('es'))]);
}

/** "75 ha altas, 45 ha bajas"; without every hectare, its kinds in a few words. */
export function highAndLowText(parts: EnvironmentPart[]): string {
	if (parts.length === 0 || parts.some((part) => part.hectares === null)) return environmentTitle(parts);

	const sum = (chosen: EnvironmentPart[]) => chosen.reduce((total, part) => total + (part.hectares ?? 0), 0);
	const low = sum(parts.filter((part) => LOW_LAND.includes(part.code)));
	const unclassified = sum(parts.filter((part) => part.code === null));
	const high = sum(parts) - low - unclassified;

	return [
		high > 0 && `${formatHa(String(high))} altas`,
		low > 0 && `${formatHa(String(low))} bajas`,
		unclassified > 0 && `${formatHa(String(unclassified))} sin clasificar`
	]
		.filter(Boolean)
		.join(', ');
}
