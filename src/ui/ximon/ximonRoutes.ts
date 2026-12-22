/**
 * XIMON is the single AI workspace and the app's landing page: questions over the records (/ximon),
 * the saved conversations (/ximon/historial) and field sheets read from a photo or PDF
 * (/ximon/planilla/:code). Dashboard, tasks and paddocks are one click away from the same header.
 */
export const XIMON_ROUTE = '/ximon';

export const XIMON_HISTORY_ROUTE = '/ximon/historial';

export const XIMON_SHEET_ROUTE = '/ximon/planilla';

export const DASHBOARD_ROUTE = '/dashboard';

export const TASKS_ROUTE = '/tasks';

export const PADDOCKS_ROUTE = '/paddocks';

/** Paddocks as a table, under evaluation beside PADDOCKS_ROUTE. */
export const PADDOCKS_TABLE_ROUTE = '/paddocks-2';

export const paddockProfilePath = (paddockId: number) => `${PADDOCKS_TABLE_ROUTE}/${paddockId}`;

/** File types the sheet reader accepts. */
export const SHEET_FILE_TYPES = '.png,.jpg,.jpeg,.webp,.pdf';

/** Path of the sheet flow; the code names the template whose review rules apply. */
export function ximonSheetPath(code?: string | null): string {
	return code ? `${XIMON_SHEET_ROUTE}/${code.toLowerCase()}` : XIMON_SHEET_ROUTE;
}

/** Link that opens a saved conversation in its tab (useAssistantUrlSync reads ?c=). */
export function ximonConversationPath(conversationId: string): string {
	return `${XIMON_ROUTE}?c=${encodeURIComponent(conversationId)}`;
}

/** Navigation state that hands a chosen document to the sheet flow, which reads it on arrival. */
export interface XimonSheetNavigationState {
	document?: File;
}

export function documentFromNavigationState(state: unknown): File | null {
	const candidate = (state as XimonSheetNavigationState | null)?.document;

	return candidate instanceof File ? candidate : null;
}

/** Navigation state that opens a new tab with a question already written (e.g. from a dashboard widget). */
export interface XimonPromptNavigationState {
	prompt?: string;
}

export function promptFromNavigationState(state: unknown): string | null {
	const candidate = (state as XimonPromptNavigationState | null)?.prompt;

	return typeof candidate === 'string' && candidate.trim() ? candidate : null;
}
