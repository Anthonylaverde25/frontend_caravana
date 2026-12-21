/** Height of the Paddocks map: the window below the screen's header, never under 420 px. */
export const MAP_HEIGHT = 'max(420px, calc(100vh - 290px))';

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
