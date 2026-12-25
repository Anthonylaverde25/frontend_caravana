import { sortRows, type TableSort } from '@/components/data-table/tableSort';
import type { PaddockEnvironmentCode } from '@/core/paddocks/domain/entities/PaddockEnvironment';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import { coverLabel } from '@/core/paddocks/domain/rules/paddockCoverRules';

export type PaddockStateFilter = 'ALL' | 'OCCUPIED' | 'FREE';
/** A kind of land, all of them, or the paddocks nobody described (pens have none and are left out). */
export type PaddockEnvironmentFilterValue = 'ALL' | 'NONE' | PaddockEnvironmentCode;
export type PaddockSortKey = 'days' | 'heads' | 'kg' | 'area' | 'load';
export type PaddockSort = TableSort<PaddockSortKey>;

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
export const sortByColumn = (paddocks: PaddockOccupancy[], sort: PaddockSort | null): PaddockOccupancy[] =>
	sortRows(paddocks, sort, VALUE);
