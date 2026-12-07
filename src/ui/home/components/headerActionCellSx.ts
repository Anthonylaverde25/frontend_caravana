import { alpha, type SxProps, type Theme } from '@mui/material/styles';

/** Flush right-edge container that joins rectangular cell buttons with zero gap inside HomeViewHeader. */
export const headerActionCellsContainerSx: SxProps<Theme> = {
	display: 'flex',
	alignItems: 'stretch',
	mr: { xs: -1.5, sm: -2 }
};

/** Shared Excel-cell-like button geometry for HomeViewHeader right-edge actions: sharp corners, full height, 1px left divider. */
const baseHeaderActionCellSx: SxProps<Theme> = {
	minHeight: 48,
	height: '100%',
	px: 2,
	minWidth: 0,
	borderRadius: 0,
	borderLeft: 1,
	borderColor: 'divider',
	textTransform: 'none',
	whiteSpace: 'nowrap',
	fontSize: '0.8125rem',
	lineHeight: 1.2,
	transition: 'background-color 0.15s ease, color 0.15s ease',
	'& .MuiButton-startIcon': { mr: 0.85, ml: 0 },
	'&.Mui-focusVisible': {
		outline: 'none',
		boxShadow: (theme) => `inset 0 0 0 2px ${theme.palette.primary.main}`
	}
};

/** Primary cell action (e.g. "Cargar planilla", "Personalizar tablero"): subtle primary-tinted rectangular cell. */
export const primaryHeaderActionCellSx: SxProps<Theme> = [
	baseHeaderActionCellSx,
	{
		fontWeight: 600,
		color: 'primary.main',
		bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.14 : 0.06),
		'&:hover': {
			bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.22 : 0.12),
			color: (theme) => (theme.palette.mode === 'dark' ? theme.palette.primary.light : theme.palette.primary.dark)
		},
		'&:active': {
			bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.28 : 0.16)
		}
	}
];

/** Secondary cell action (e.g. "Historial", "Restablecer diseño"): crisp neutral surface cell. */
export const secondaryHeaderActionCellSx: SxProps<Theme> = [
	baseHeaderActionCellSx,
	{
		fontWeight: 500,
		color: 'text.primary',
		bgcolor: (theme) =>
			theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.03) : theme.palette.background.default,
		'& .MuiButton-startIcon': { color: 'text.secondary' },
		'&:hover': {
			bgcolor: 'action.hover',
			color: 'text.primary',
			'& .MuiButton-startIcon': { color: 'text.primary' }
		},
		'&:active': {
			bgcolor: 'action.selected'
		}
	}
];

/** Destructive cell action (e.g. "Eliminar" on custom boards): subtle error-tinted cell on hover. */
export const dangerHeaderActionCellSx: SxProps<Theme> = [
	baseHeaderActionCellSx,
	{
		fontWeight: 500,
		color: 'error.main',
		bgcolor: (theme) =>
			theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.03) : theme.palette.background.default,
		'&:hover': {
			bgcolor: (theme) => alpha(theme.palette.error.main, theme.palette.mode === 'dark' ? 0.16 : 0.08),
			color: 'error.dark'
		},
		'&:active': {
			bgcolor: (theme) => alpha(theme.palette.error.main, theme.palette.mode === 'dark' ? 0.22 : 0.14)
		}
	}
];
