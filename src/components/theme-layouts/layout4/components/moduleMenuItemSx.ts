import type { SxProps, Theme } from '@mui/material/styles';

/** An entry of the module menu; the hidden row that measures them uses the same one. */
export const moduleMenuItemSx = (active: boolean, open = false): SxProps<Theme> => ({
	display: 'flex',
	alignItems: 'center',
	gap: 0.5,
	flexShrink: 0,
	height: 36,
	px: 1.125,
	borderRadius: '6px',
	fontSize: 'data',
	whiteSpace: 'nowrap',
	fontWeight: active ? 600 : 500,
	color: active ? 'primary.main' : 'text.secondary',
	bgcolor: open ? 'action.hover' : 'transparent',
	'&:hover': { bgcolor: 'action.hover' },
	'&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 }
});
