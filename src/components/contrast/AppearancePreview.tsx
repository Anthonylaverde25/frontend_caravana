import { Box } from '@mui/material';
import { ACTION_PALETTES, type ActionPaletteId, HIGH_CONTRAST_FRAME } from '@/configs/theme/actionPalettes';
import { paletteShades } from '@/configs/theme/buildAppTheme';
import type { ThemeMode } from '@/configs/theme/statusTones';
import type { FrameStyle } from '@/contexts/ContrastThemeContext';

interface AppearancePreviewProps {
  palette: ActionPaletteId;
  frame: FrameStyle;
  mode: ThemeMode;
  highContrast?: boolean;
}

/** The app in miniature with a palette and a frame: menu, sheet, active tab, text and main button. */
export default function AppearancePreview({ palette, frame, mode, highContrast = false }: AppearancePreviewProps) {
  const shades = paletteShades(palette, mode, highContrast);
  const deep = highContrast ? HIGH_CONTRAST_FRAME : frame === 'deep' ? ACTION_PALETTES[palette].deepFrame : null;
  const frameBg = deep?.background ?? shades.frame;
  const frameText = deep?.text ?? shades.textSoft;
  const bar = (width: string | number, color: string, height = 5) => (
    <Box sx={{ width, height, borderRadius: '3px', bgcolor: color, flexShrink: 0 }} />
  );

  return (
    <Box
      aria-hidden
      sx={{
        width: '100%',
        height: 104,
        display: 'grid',
        gridTemplateColumns: '30% 1fr',
        borderRadius: '6px',
        border: `1px solid ${shades.line}`,
        overflow: 'hidden',
        bgcolor: frameBg
      }}
    >
      <Box sx={{ p: 1, display: 'flex', flexDirection: 'column', gap: 0.75, opacity: 0.75 }}>
        {bar('70%', frameText)}
        {bar('90%', frameText)}
        {bar('55%', frameText)}
        {bar('80%', frameText)}
      </Box>
      <Box sx={{ mt: 1, p: 1, display: 'flex', flexDirection: 'column', gap: 0.75, bgcolor: shades.sheet, borderTopLeftRadius: '6px' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {bar('42%', shades.text, 7)}
          <Box sx={{ width: 34, height: 14, borderRadius: '4px', bgcolor: shades.action, display: 'grid', placeItems: 'center' }}>
            {bar(18, shades.onAction, 3)}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, borderBottom: `1px solid ${shades.line}` }}>
          <Box sx={{ pb: 0.5, borderBottom: `2px solid ${shades.action}` }}>{bar(24, shades.action, 4)}</Box>
          <Box sx={{ pb: 0.5 }}>{bar(24, shades.textSoft, 4)}</Box>
        </Box>
        <Box sx={{ height: 14, borderRadius: '3px', bgcolor: shades.actionSoft, px: 0.75, display: 'flex', alignItems: 'center' }}>
          {bar('45%', shades.action, 4)}
        </Box>
        {bar('80%', shades.textSoft, 4)}
      </Box>
    </Box>
  );
}
