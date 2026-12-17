import type { ReactNode } from 'react';
import { Paper, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface GestationSidePanelProps {
  title: string;
  icon: string;
  iconColor: string;
  /** Gap between the items. */
  spacing: number;
  children: ReactNode;
}

/** Titled box of the side column of the reproductive board. */
export default function GestationSidePanel({ title, icon, iconColor, spacing, children }: GestationSidePanelProps) {
  return (
    <Paper
      elevation={0}
      sx={{ p: 2.5, border: 1, borderColor: 'divider', borderRadius: '4px', bgcolor: 'background.paper' }}
    >
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        sx={{ mb: 2, borderBottom: 1, borderColor: 'divider', pb: 1 }}
      >
        <FuseSvgIcon size={18} sx={{ color: iconColor }}>
          {icon}
        </FuseSvgIcon>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {title}
        </Typography>
      </Stack>

      <Stack spacing={spacing}>{children}</Stack>
    </Paper>
  );
}
