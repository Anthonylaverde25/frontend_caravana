import type { ReactNode } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import _ from 'lodash';
import { defaultThemeOptions } from '@fuse/default-settings';

/**
 * The theme of the printed sheets, fixed on purpose: a sheet is laid out to the millimetre and read
 * by the scanner, so the palette, the dark mode and the type scale of the screens never reach it.
 */
const sheetTheme = createTheme(
  _.merge({}, defaultThemeOptions, {
    cssVariables: false,
    palette: {
      mode: 'light' as const,
      primary: { main: '#0D47A1', light: '#5472D3', dark: '#002171', contrastText: '#FFFFFF' },
      secondary: { main: '#1565C0', light: '#3C83D6', dark: '#0E4B90', contrastText: '#FFFFFF' },
      text: { primary: '#1F232B', secondary: '#4B5563', disabled: '#9CA3AF' },
      background: { default: '#F6F7F8', paper: '#FFFFFF' },
      divider: '#E5E7EB'
    },
    typography: { htmlFontSize: 16, fontSize: 13, body1: { fontSize: '0.8125rem' }, body2: { fontSize: '0.8125rem' } }
  })
);

export default function PrintSheetTheme({ children }: { children: ReactNode }) {
  return <ThemeProvider theme={sheetTheme}>{children}</ThemeProvider>;
}
