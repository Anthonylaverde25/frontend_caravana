/**
 * XIMON is the single AI workspace: questions over the records (/ximon) and field sheets read from a
 * photo or PDF (/ximon/planilla/:code). Both share the same flow tabs.
 */
export const XIMON_ROUTE = '/ximon';

export const XIMON_SHEET_ROUTE = '/ximon/planilla';

/** Query param that opens the "Planillas para imprimir" dialog over the workspace. */
export const PRINTABLE_SHEETS_PARAM = 'planillas';

/** File types the sheet reader accepts. */
export const SHEET_FILE_TYPES = '.png,.jpg,.jpeg,.webp,.pdf';

/** Path of the sheet flow; the code names the template whose review rules apply. */
export function ximonSheetPath(code?: string | null): string {
	return code ? `${XIMON_SHEET_ROUTE}/${code.toLowerCase()}` : XIMON_SHEET_ROUTE;
}

/** Navigation state that hands a chosen document to the sheet flow, which reads it on arrival. */
export interface XimonSheetNavigationState {
	document?: File;
}

export function documentFromNavigationState(state: unknown): File | null {
	const candidate = (state as XimonSheetNavigationState | null)?.document;

	return candidate instanceof File ? candidate : null;
}
