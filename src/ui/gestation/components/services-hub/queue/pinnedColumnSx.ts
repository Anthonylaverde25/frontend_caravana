import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material/styles';

/**
 * Keeps "Próximo paso" in sight when the table is wider than the screen (a tablet, a small laptop).
 * On a phone each row is a card and there is nothing to pin. `tint` is the row's own background,
 * painted over the sheet so the columns that scroll under do not show through.
 */
export const pinnedColumnSx = (zIndex: number, tint?: string): SystemStyleObject<Theme> => ({
  '@media (min-width:600px)': {
    position: 'sticky',
    right: 0,
    zIndex,
    boxShadow: (theme) => `-1px 0 0 ${theme.vars.palette.divider}`,
    ...(tint && { bgcolor: 'background.paper', backgroundImage: `linear-gradient(${tint}, ${tint})` }),
  },
});
