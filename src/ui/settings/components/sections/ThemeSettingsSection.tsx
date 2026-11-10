import { Box } from '@mui/material';
import useFuseSettings from '@fuse/core/FuseSettings/hooks/useFuseSettings';
import FuseSettings, { FuseSettingsConfigType } from '@fuse/core/FuseSettings/FuseSettings';
import FuseSettingsViewerDialog from 'src/components/theme-layouts/components/FuseSettingsViewerDialog';
import useUser from '@auth/useUser';
import { useSnackbar } from 'notistack';
import SettingsSection from '../SettingsSection';

/**
 * Theme and layout settings section for the system settings view.
 * Enables customization of layout style, orientation, navigation bars, and color palettes.
 */
export default function ThemeSettingsSection() {
  const { isGuest, updateUserSettings } = useUser();
  const { enqueueSnackbar } = useSnackbar();
  const { data: settings, setSettings } = useFuseSettings();

  const handleSettingsChange = async (newSettings: Partial<FuseSettingsConfigType>) => {
    const updatedSettings = setSettings(newSettings);

    if (!isGuest) {
      const updatedUserData = await updateUserSettings(updatedSettings);

      if (updatedUserData) {
        enqueueSnackbar('Configuración de tema guardada.', {
          variant: 'success',
        });
      }
    }
  };

  return (
    <SettingsSection id="theme">
      <Box sx={{ width: '100%', maxWidth: 760 }}>
        <FuseSettings
          value={settings}
          onChange={handleSettingsChange}
        />

        <Box sx={{ mt: 4, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <FuseSettingsViewerDialog />
        </Box>
      </Box>
    </SettingsSection>
  );
}

