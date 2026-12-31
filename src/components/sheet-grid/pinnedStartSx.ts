import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material/styles';

/** Where the tag column sticks: after a 44px checkbox column, one pixel over it so nothing shows between them. */
export const PINNED_TAG_LEFT = 43;

/**
 * Keeps the first columns of a wide sheet (the checkbox, the ear tag) in sight while the rest scrolls
 * sideways. On a phone each row is a card and there is nothing to pin. `tint` is the row's own
 * background, painted over the sheet so the columns that scroll under do not show through.
 */
export const pinnedStartSx = (left: number, zIndex: number, tint?: string): SystemStyleObject<Theme> => ({
	'@media (min-width:600px)': {
		position: 'sticky',
		left,
		zIndex,
		boxShadow: (theme) => `1px 0 0 ${theme.vars.palette.divider}`,
		...(tint && { bgcolor: 'background.paper', backgroundImage: `linear-gradient(${tint}, ${tint})` })
	}
});
