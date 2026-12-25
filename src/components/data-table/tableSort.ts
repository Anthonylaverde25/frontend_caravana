export type SortDirection = 'desc' | 'asc';

export interface TableSort<K extends string> {
	key: K;
	direction: SortDirection;
}

export type SortValue = number | string | null;

/** Three clicks on a column: its natural first order, the opposite, and back to the order of the screen. */
export function nextSort<K extends string>(
	current: TableSort<K> | null,
	key: K,
	first: SortDirection = 'desc'
): TableSort<K> | null {
	if (current?.key !== key) return { key, direction: first };

	return current.direction === first ? { key, direction: first === 'desc' ? 'asc' : 'desc' } : null;
}

const compare = (a: number | string, b: number | string): number =>
	typeof a === 'number' && typeof b === 'number'
		? a - b
		: String(a).localeCompare(String(b), 'es', { numeric: true, sensitivity: 'base' });

/** Sorted by one column; a row without that value goes last in both directions. */
export function sortRows<T, K extends string>(
	rows: T[],
	sort: TableSort<K> | null,
	values: Record<K, (row: T) => SortValue>
): T[] {
	if (!sort) return rows;

	const valueOf = values[sort.key];

	return [...rows].sort((a, b) => {
		const [x, y] = [valueOf(a), valueOf(b)];

		if (x === null || y === null) return Number(x === null) - Number(y === null);

		return sort.direction === 'desc' ? compare(y, x) : compare(x, y);
	});
}
