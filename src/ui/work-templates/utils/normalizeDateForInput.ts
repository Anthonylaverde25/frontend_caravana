/**
 * Turns a date as the AI read it from paper (DD/MM/YYYY, YYYY-MM-DD, with stray spaces) into the
 * YYYY-MM-DD a date input expects. An empty or unreadable date falls back to today.
 */
export const normalizeDateForInput = (rawDate?: string | null): string => {
	if (!rawDate) return new Date().toISOString().slice(0, 10);

	const clean = rawDate.replace(/\s*([/\-.])\s*/g, '$1').trim();

	if (clean.includes('_') || clean === '') {
		return new Date().toISOString().slice(0, 10);
	}

	// Check YYYY-MM-DD
	const ymdMatch = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);

	if (ymdMatch) {
		const [, y, m, d] = ymdMatch;
		return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
	}

	// Check DD-MM-YYYY
	const dmyMatch = clean.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);

	if (dmyMatch) {
		const [, d, m, y] = dmyMatch;
		return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
	}

	const parsed = Date.parse(clean);

	if (!isNaN(parsed)) {
		return new Date(parsed).toISOString().slice(0, 10);
	}

	return new Date().toISOString().slice(0, 10);
};
