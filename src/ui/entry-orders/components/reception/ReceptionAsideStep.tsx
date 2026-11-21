import React from 'react';
import { Box, Stack, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface ReceptionAsideStepProps {
  title: string;
  /** What the step explains once, kept out of the way in a tooltip. */
  info?: React.ReactNode;
  /** The step's state, on the right of its title ("1 de 2", "Completo"). */
  status?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * One step of the reception aside: a section of a single white sheet, separated from the
 * next by a line — never a card inside a card. The explanation sits behind an (i); only what asks
 * the operator to act is written on the sheet.
 */
export const ReceptionAsideStep: React.FC<ReceptionAsideStepProps> = ({ title, info, status, children }) => (
  <Box component="section" sx={{ px: 2.5, py: 2, '& + &': { borderTop: 1, borderColor: 'divider' } }}>
    <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 1.5 }}>
      <Typography sx={{ fontWeight: 700, fontSize: '0.92rem' }}>{title}</Typography>
      {info && (
        <Tooltip title={info} placement="right" arrow>
          <Box component="span" sx={{ display: 'inline-flex', color: 'text.disabled', cursor: 'help' }}>
            <FuseSvgIcon size={16}>heroicons-outline:information-circle</FuseSvgIcon>
          </Box>
        </Tooltip>
      )}
      <Box sx={{ flex: 1 }} />
      {status}
    </Stack>
    {children}
  </Box>
);

export default ReceptionAsideStep;
