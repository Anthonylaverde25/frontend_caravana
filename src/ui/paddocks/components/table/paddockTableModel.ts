import type { PaddockEnvironmentCode } from '@/core/paddocks/domain/entities/PaddockEnvironment';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { coverLabel } from '@/core/paddocks/domain/rules/paddockCoverRules';

export type PaddockStateFilter = 'ALL' | 'OCCUPIED' | 'FREE';
/** A kind of land, all of them, or the paddocks nobody described (pens have none and are left out). */
export type PaddockEnvironmentFilterValue = 'ALL' | 'NONE' | PaddockEnvironmentCode;
export type PaddockSortKey = 'days' | 'heads' | 'kg' | 'area' | 'load';
export interface PaddockSort {
	key: PaddockSortKey;
	direction: 'desc' | 'asc';
}

/** Days in its current state: occupied or resting; null when it was never used. */
export const daysInState = (paddock: PaddockOccupancy): number | null =>
	paddock.isOccupied ? paddock.daysOccupied : paddock.daysResting;

const VALUE: Record<PaddockSortKey, (paddock: PaddockOccupancy) => number | null> = {
	days: daysInState,
	heads: (p) => p.heads,
	kg: (p) => p.totalKg || null,
	area: (p) => (p.areaHa === null ? null : Number(p.areaHa)),
	load: (p) => p.headsPerHa
};

export const foldText = (text: string) =>
	text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim();

/** Paddocks whose name, one of whose batches, whose use (with its forages) or one of whose kinds of land matches the search. */
export function searchPaddocks(paddocks: PaddockOccupancy[], query: string): PaddockOccupancy[] {
	const term = foldText(query);

	return term
		? paddocks.filter(
				(p) =>
					foldText(p.name).includes(term) ||
					p.batches.some((b) => foldText(b.name).includes(term)) ||
					(p.currentCover !== null && foldText(coverLabel(p.currentCover)).includes(term)) ||
					p.environments.some((e) => foldText(e.label).includes(term))
			)
		: paddocks;
}

export const inState = (paddock: PaddockOccupancy, state: PaddockStateFilter) =>
	state === 'ALL' || paddock.isOccupied === (state === 'OCCUPIED');

export function hasEnvironment(paddock: PaddockOccupancy, filter: PaddockEnvironmentFilterValue): boolean {
	if (filter === 'ALL') return true;

	if (filter === 'NONE') return paddock.kind === 'PASTURE' && paddock.environments.length === 0;

	return paddock.environments.some((e) => e.environment === filter);
}

/** Sorted by one column; a paddock without that figure goes last in both directions. */
export function sortByColumn(paddocks: PaddockOccupancy[], sort: PaddockSort | null): PaddockOccupancy[] {
	if (!sort) return paddocks;

	const valueOf = VALUE[sort.key];

	return [...paddocks].sort((a, b) => {
		const [x, y] = [valueOf(a), valueOf(b)];

		if (x === null || y === null) return Number(x === null) - Number(y === null);

		return sort.direction === 'desc' ? y - x : x - y;
	});
}

/** Three clicks on a column: most first, least first, back to the operational order. */
export function nextSort(current: PaddockSort | null, key: PaddockSortKey): PaddockSort | null {
	if (current?.key !== key) return { key, direction: 'desc' };

	return current.direction === 'desc' ? { key, direction: 'asc' } : null;
}
