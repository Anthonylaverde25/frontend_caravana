import type { ReactNode } from 'react';
import { Box, Button, FormControlLabel, Switch, Typography, useTheme } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import AppearanceOption from '@/components/contrast/AppearanceOption';
import AppearancePreview from '@/components/contrast/AppearancePreview';
import { ACTION_PALETTE_IDS, ACTION_PALETTES } from '@/configs/theme/actionPalettes';
import { type FrameStyle, useContrastTheme } from '@/contexts/ContrastThemeContext';
import SettingsSection from '../SettingsSection';

const FRAMES: { id: FrameStyle; label: string; description: string }[] = [
  { id: 'neutral', label: 'Neutro', description: 'Barra y menú en gris, para que mande el contenido' },
  { id: 'deep', label: 'Con color', description: 'Barra y menú en el tono oscuro de la paleta' }
];

function OptionGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" sx={{ mb: 1.5 }}>
        {title}
      </Typography>
      <Box role="radiogroup" aria-label={title} sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))' }}>
        {children}
      </Box>
    </Box>
  );
}

/**
 * Appearance section of `/settings`: the action colour, the frame around the content and the high
 * contrast for the chute. The choice is saved on the device.
 */
export default function AppearanceSection() {
  const { settings, updateAppearance, resetToDefault } = useContrastTheme();
  const { mode } = useTheme().palette;

  return (
    <SettingsSection
      id="appearance"
      actions={
        <Button variant="outlined" size="small" onClick={resetToDefault} startIcon={<FuseSvgIcon size={16}>lucide:rotate-ccw</FuseSvgIcon>} sx={{ borderRadius: '6px' }}>
          Restablecer
        </Button>
      }
    >
      <Box sx={{ width: '100%', maxWidth: 760 }}>
        <OptionGroup title="Color">
          {ACTION_PALETTE_IDS.map((id) => (
            <AppearanceOption
              key={id}
              label={ACTION_PALETTES[id].label}
              description={ACTION_PALETTES[id].description}
              selected={settings.palette === id}
              onSelect={() => updateAppearance({ palette: id })}
            >
              <AppearancePreview palette={id} frame={settings.frame} mode={mode} />
            </AppearanceOption>
          ))}
        </OptionGroup>

        <OptionGroup title="Marco">
          {FRAMES.map(({ id, label, description }) => (
            <AppearanceOption key={id} label={label} description={description} selected={settings.frame === id} onSelect={() => updateAppearance({ frame: id })}>
              <AppearancePreview palette={settings.palette} frame={id} mode={mode} />
            </AppearanceOption>
          ))}
        </OptionGroup>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: '8px' }}>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Alto contraste
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Para trabajar al sol: texto en negro o blanco pleno, líneas más marcadas y marco negro. Reemplaza al marco elegido.
            </Typography>
          </Box>
          <FormControlLabel
            control={<Switch checked={settings.highContrast} onChange={(event) => updateAppearance({ highContrast: event.target.checked })} />}
            label={settings.highContrast ? 'Activo' : 'Inactivo'}
            labelPlacement="start"
            sx={{ m: 0, flexShrink: 0 }}
          />
        </Box>
      </Box>
    </SettingsSection>
  );
}
