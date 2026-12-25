const DAY_MS = 86_400_000;

/** "hoy", "ayer", "hace 37 días" for a day already gone; empty for one still to come. */
export function daysAgo(value: string): string {
	const [year, month, day] = value.slice(0, 10).split('-').map(Number);
	const now = new Date();
	const days = Math.round(
		(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(year, month - 1, day)) / DAY_MS
	);

	if (days < 0) return '';

	if (days === 0) return 'hoy';

	return days === 1 ? 'ayer' : `hace ${days} días`;
}
