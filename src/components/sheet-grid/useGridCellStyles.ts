import { useTheme } from '@mui/material/styles';

/**
 * The spreadsheet look shared by every data grid of the full-screen entries, taken from the
 * reception of "Recibir y registrar caravanas": borderless inputs inside bordered cells, the focus
 * and the error drawn as an inset ring so the grid never shifts, a single compact header row.
 */
export function useGridCellStyles() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const cellSx = {
    p: 0,
    borderRight: 1,
    borderBottom: 1,
    borderColor: theme.palette.divider,
    '&:last-child': { borderRight: 0 }
  } as const;

  const inputSx = {
    '& .MuiInputBase-root': {
      borderRadius: 0,
      fontSize: 'data',
      backgroundColor: 'transparent',
      height: '40px',
      color: theme.palette.text.primary,
      '&:hover': { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)' },
      '&.Mui-focused': { backgroundColor: theme.palette.background.paper, boxShadow: `inset 0 0 0 2px ${theme.palette.primary.main}`, zIndex: 1 },
      '&.Mui-error': { boxShadow: `inset 0 0 0 2px ${theme.palette.error.main}` },
      '&.Mui-disabled': { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : '#f6f7f8' }
    },
    '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
    '& input': { padding: '8px 10px' }
  } as const;

  const headerBg = theme.palette.background.default;
  const zebraBg = isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.015)';
  const groupBg = theme.palette.action.hover;
  const selectedBg = theme.palette.primary.soft;

  /** A column title: one row, sentence case, compact. */
  const headSx = { ...cellSx, bgcolor: headerBg, fontWeight: 500, px: 1.25, py: 1, fontSize: 'support', color: theme.palette.text.secondary } as const;
  /** The row number (or the row checkbox) on the left, grey like the header. */
  const indexSx = { ...cellSx, bgcolor: headerBg, color: theme.palette.text.disabled, fontSize: 'min', width: 44, textAlign: 'center', verticalAlign: 'middle', px: 0.5 } as const;
  /** A read-only value, the height of an input cell. */
  const textCellSx = { ...cellSx, px: 1.25, height: 40, fontSize: 'data' } as const;
  /** The ring of a cell the server objected to. */
  const errorRing = { boxShadow: `inset 0 0 0 2px ${theme.palette.error.main}` } as const;

  return { theme, isDark, cellSx, inputSx, headerBg, zebraBg, groupBg, selectedBg, headSx, indexSx, textCellSx, errorRing };
}
