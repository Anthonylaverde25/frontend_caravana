/** Height of the Paddocks map in «Hacienda Propia»: the window below its header, tabs and KPIs, never under 420 px. */
export const MAP_HEIGHT = 'max(420px, calc(var(--page-height, 100vh) - 376px))';

/** Color legend of the view mode, bottom left: the field is framed clear of it. */
export const LEGEND_WIDTH = 240;

/** A card floating over the map, top left: the info card and the edit panel share it. */
export const mapCardSx = {
	position: 'absolute',
	top: 12,
	left: 12,
	zIndex: 2,
	width: 300,
	maxWidth: 'calc(100% - 24px)',
	maxHeight: 'calc(100% - 24px)',
	overflowY: 'auto',
	borderRadius: '8px',
	p: 2
} as const;
