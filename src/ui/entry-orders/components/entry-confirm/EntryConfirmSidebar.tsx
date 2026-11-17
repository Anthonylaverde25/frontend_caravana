import React from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import DteEntryForm from '../dte/DteEntryForm';
import type { DteDraft } from '../dte/useDteDraft';

interface EntryConfirmSidebarProps {
  draft: DteDraft;
  /** Head bought still waiting for their document. */
  pending: number;
  /** Head the DTE (or the troop, while no count is written) declares. */
  declared: number;
  /** Caravans written down so far. */
  received: number;
  /** Animals that arrived with an injury. */
  injured: number;
  /** "Pesos": how the animals were weighed, between the DTE and the summary. */
  weighing: React.ReactNode;
  /** Shown under the summary: the warning when fewer head arrive than declared. */
  children?: React.ReactNode;
}

const Figure: React.FC<{ label: string; value: number; tone?: 'warning' | 'success' }> = ({ label, value, tone }) => (
  <Box sx={{ flex: 1, minWidth: 0 }}>
    <Typography sx={{ fontSize: '1.25rem', fontWeight: 800, lineHeight: 1.1, color: tone ? `${tone}.main` : 'text.primary' }}>{value}</Typography>
    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2, display: 'block' }}>
      {label}
    </Typography>
  </Box>
);

/**
 * The side column of the "Registrar ingreso" confirmation: the DTE (recommended, never required)
 * with its fields one under the other, how the animals were weighed, and the count summary.
 * The troop context sits in a strip above, and the caravan grid takes the rest of the screen.
 */
export const EntryConfirmSidebar: React.FC<EntryConfirmSidebarProps> = ({ draft, pending, declared, received, injured, weighing, children }) => {
  const withoutDte = draft.dteNumber.trim() === '';
  const missing = Math.max(0, declared - received);

  return (
    <Stack spacing={2.5}>
      <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
        <Typography sx={sectionTitleSx}>{withoutDte ? 'Recepción sin DTE' : 'Recepción del DTE'}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5, mb: 1.5 }}>
          Recomendado: sin DTE el ingreso se registra igual y la orden queda marcada para cargarlo después.
        </Typography>
        <DteEntryForm draft={draft} pending={pending} withArrival optional stacked />
      </Paper>

      {weighing}

      <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
        <Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>Resumen</Typography>
        <Stack direction="row" spacing={1.5}>
          <Figure label="declaradas" value={declared} />
          <Figure label="con caravana" value={received} tone={received > 0 ? 'success' : undefined} />
          <Figure label="faltan" value={missing} tone={missing > 0 ? 'warning' : undefined} />
          <Figure label="con lesión" value={injured} tone={injured > 0 ? 'warning' : undefined} />
        </Stack>
      </Paper>

      {children}
    </Stack>
  );
};

export default EntryConfirmSidebar;
