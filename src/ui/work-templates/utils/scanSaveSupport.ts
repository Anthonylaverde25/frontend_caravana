/**
 * Which scanned sheets this screen can save. Each listed code has its own save flow (ING-01 is the
 * generic troop entry); any other sheet (REP-01, REP-02, MON-01, OP-01, OP-02) is read and shown
 * but never saved here, so it cannot fall into the troop entry and create caravans.
 */
const SAVABLE_SCAN_CODES: ReadonlySet<string> = new Set([
	'ING-01',
	'ING-02',
	'ING-03',
	'TOR-01',
	'LSER-01',
	'DEST-01',
	'CACT-01',
	'PAR-01'
]);

/** Where a sheet that cannot be saved here is loaded instead, when there is such a place. */
const ELSEWHERE: Readonly<Record<string, { label: string; path: string }>> = {
	// "Cargar tacto" is an action on each open order of the services hub.
	'REP-01': { label: 'Cargar tacto desde Servicios', path: '/gestation/services/conventional' }
};

export function canSaveScannedSheet(code: string | null | undefined): boolean {
	return !!code && SAVABLE_SCAN_CODES.has(code.toUpperCase());
}

export function whereToLoadSheet(code: string | null | undefined): { label: string; path: string } | null {
	return code ? (ELSEWHERE[code.toUpperCase()] ?? null) : null;
}
