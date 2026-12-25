import { alpha, useTheme } from '@mui/material';

/**
 * The tokens of the grouped view of "Asignar a lote propio" (Proveedor → Lotes), so the birth
 * orders grouped by order and batch read exactly like it.
 */
export function useGroupedOrderStyles() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const headerBorder = theme.palette.divider;
  const bodyBorder = theme.palette.divider;

  return {
    isDark,
    active: theme.palette.primary.main,
    divider: theme.palette.divider,
    zebraBg: alpha(theme.palette.text.primary, 0.02),
    toolbarSx: {
      p: 2,
      mb: 2,
      borderRadius: '8px',
      border: '1px solid',
      borderColor: headerBorder,
      bgcolor: theme.palette.background.paper,
      boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
    },
    headerCell: {
      py: 1.5,
      px: 1.5,
      fontSize: 'min',
      fontWeight: 600,
      color: theme.palette.text.secondary,
      borderBottom: '1px solid',
      borderRight: '1px solid',
      borderColor: headerBorder,
      whiteSpace: 'nowrap' as const,
      bgcolor: theme.palette.background.default
    },
    bodyCell: {
      px: 1.5,
      py: 1.2,
      borderRight: '1px solid',
      borderBottom: '1px solid',
      borderColor: bodyBorder
    },
    captionText: { color: 'text.secondary', fontSize: 'min', display: 'block' }
  };
}
