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
