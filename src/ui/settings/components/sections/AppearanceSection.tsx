import { Box, Button, FormControlLabel, Paper, Switch, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useContrastTheme } from '@/contexts/ContrastThemeContext';
import { PresetSelector } from '@/components/contrast/PresetSelector';
import { ColorCustomizer } from '@/components/contrast/ColorCustomizer';
import SettingsSection from '../SettingsSection';

/**
 * Contrast and color palettes configuration section within `/settings`.
 * Controls high-contrast field/manga presets, active mode toggle, and custom color adjustments.
 */
export default function AppearanceSection() {
  const {
    settings,
    updateSettings,
    applyPreset,
    resetToDefault,
    toggleEnabled,
  } = useContrastTheme();

  return (
    <SettingsSection
      id="appearance"
      actions={
        <Button
          variant="outlined"
          size="small"
          onClick={resetToDefault}
          startIcon={<FuseSvgIcon size={16}>lucide:rotate-ccw</FuseSvgIcon>}
          sx={{ borderRadius: '6px' }}
        >
          Restablecer
        </Button>
      }
    >
      <Box sx={{ width: '100%', maxWidth: 760 }}>
        {/* Enable / Disable Contrast Mode Card */}
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            mb: 3,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: (theme) =>
              settings.enabled
                ? `${theme.palette.primary.main}0A`
                : theme.palette.background.paper,
            borderColor: (theme) =>
              settings.enabled ? `${theme.palette.primary.main}40` : theme.palette.divider,
            transition: 'all 0.2s ease-in-out',
          }}
        >
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Modo Contraste & Paletas
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {settings.enabled
                ? 'Aplicando diseño seleccionado a la interfaz'
                : 'Se utilizan los estilos base del sistema'}
            </Typography>
          </Box>
          <FormControlLabel
            control={
              <Switch
                checked={settings.enabled}
                onChange={toggleEnabled}
                color="primary"
              />
            }
            label={settings.enabled ? 'Activo' : 'Inactivo'}
            labelPlacement="start"
            sx={{ m: 0 }}
          />
        </Paper>

        {/* Preset Selector with Visual Cards and Categories */}
        <PresetSelector
          currentPreset={settings.preset}
          enabled={settings.enabled}
          onSelect={(preset) => applyPreset(preset)}
        />

        {/* Collapsible Manual Fine-Tuning */}
        <Box sx={{ mt: 3 }}>
          <ColorCustomizer
            settings={settings}
            updateSettings={updateSettings}
          />
        </Box>
      </Box>
    </SettingsSection>
  );
}
