import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';

/**
 * Operational sort order: longest-occupied paddocks first (next to rotate),
 * followed by longest-resting paddocks (ready to receive stock), then unused.
 */
export function sortPaddocks(paddocks: PaddockOccupancy[]): PaddockOccupancy[] {
	return [...paddocks].sort((a, b) => {
		if (a.isOccupied !== b.isOccupied) return a.isOccupied ? -1 : 1;
		if (a.isOccupied) return (b.daysOccupied ?? 0) - (a.daysOccupied ?? 0);
		return (b.daysResting ?? -1) - (a.daysResting ?? -1);
	});
}
