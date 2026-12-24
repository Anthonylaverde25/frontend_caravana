export const HEADER_HEIGHT = 48;
export const RAIL_WIDTH = 58;
export const MENU_HEIGHT = 46;
/** Frame left visible under the sheet. */
export const SHEET_BOTTOM_GAP = 10;

/**
 * What the menu and the gap under the sheet take from a screen, compared to a frame that only has a
 * header. The screens size their grids with `calc(var(--page-height, 100vh) - …)`: inside the sheet
 * the variable discounts it; in a full-screen dialog, outside the sheet, it is the whole window.
 */
export const PAGE_HEIGHT = `calc(100vh - ${MENU_HEIGHT + SHEET_BOTTOM_GAP + 2}px)`;

/** XIMON beside the sheet: narrower on a laptop, so the screen keeps most of the window. */
export const ASSISTANT_PANEL_WIDTH = 'clamp(360px, 28vw, 460px)';
export const ASSISTANT_PANEL_ID = 'fuse-assistant-panel';
export const ASK_XIMON_BUTTON_ID = 'ask-ximon-button';

/** The edges of the sheet in the window, for a bar the screen keeps fixed at the bottom. */
export const SHEET_EDGES = {
	'--sheet-left': `${RAIL_WIDTH + 1}px`,
	'--sheet-right': '9px',
	'--sheet-bottom': `${SHEET_BOTTOM_GAP + 1}px`,
	[`&:has(> #${ASSISTANT_PANEL_ID})`]: { '--sheet-right': `calc(${ASSISTANT_PANEL_WIDTH} + 9px)` }
};
