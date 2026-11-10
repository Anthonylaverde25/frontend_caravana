import { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { settingsSection, SettingsSectionId } from '../config/settingsNavigation';

interface SettingsSectionProps {
  id: SettingsSectionId;
  /** The section's own buttons, at the right of its title. */
  actions?: ReactNode;
  children: ReactNode;
}

/** The frame of a /settings section: its title and description over a hairline, then its content. */
export default function SettingsSection({ id, actions, children }: SettingsSectionProps) {
  const section = settingsSection(id);

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
        spacing={2}
        sx={{ pb: 2, borderBottom: 1, borderColor: 'divider' }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography component="h2" sx={{ fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.3 }}>
            {section.title}
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary', fontSize: '0.875rem' }}>
            {section.description}
          </Typography>
        </Box>
        {actions}
      </Stack>
      {children}
    </Stack>
  );
}
