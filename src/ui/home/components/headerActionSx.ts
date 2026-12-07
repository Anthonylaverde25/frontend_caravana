import type { SxProps, Theme } from '@mui/material/styles';

/** Quiet text button for the home header actions: no border, icon plus label. */
export const headerActionSx: SxProps<Theme> = {
	alignSelf: 'center',
	height: 32,
	px: 1.25,
	minWidth: 0,
	whiteSpace: 'nowrap',
	borderRadius: '6px',
	textTransform: 'none',
	fontWeight: 500,
	fontSize: '0.8125rem',
	color: 'text.secondary',
	'& .MuiButton-startIcon': { mr: 0.75 },
	'&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
};
