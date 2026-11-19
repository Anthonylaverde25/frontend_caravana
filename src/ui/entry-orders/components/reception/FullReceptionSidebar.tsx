import React from 'react';
import { Alert, Box, Paper, Stack, TextField, Typography } from '@mui/material';
import type { EntryOrder, EntryOrderDte } from '@/features/entry-orders/types';
import { filledInputProps, sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import { formatDate } from '../entryOrderFormat';
import ReceivedHeadsField, { HeadsComparison } from './ReceivedHeadsField';
import DteCaravanCount from './DteCaravanCount';
import HeadsByBatchField from './HeadsByBatchField';
import ReceptionDestinationBlock from './ReceptionDestinationBlock';
import type { DteReception } from './useDteReception';

interface FullReceptionSidebarProps {
  order: EntryOrder;
  dte: EntryOrderDte;
  reception: DteReception;
  /** "Pesos": how the animals were weighed, between the reception and the summary. */
  weighing: React.ReactNode;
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
 * The side of the reception screen, laid out like "Registrar ingreso": the reception, how the
 * animals were weighed, and the count as it goes. Receiving head in transit it asks when they
 * arrived and how many — which closes the DTE —; identifying head already received ("Cargar
 * caravanas") that day and count are fixed: the caravans enter with the day their head arrived.
 */
export const FullReceptionSidebar: React.FC<FullReceptionSidebarProps> = ({ order, dte, reception, weighing }) => {
  const { expected, received, caravans, rows, identifying } = reception;
  const withoutCaravan = Math.max(0, (identifying ? expected : (received ?? 0)) - caravans);

  return (
    <Stack spacing={2.5}>
      <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
        <Typography sx={sectionTitleSx}>Recepción{dte.dte_number ? ' del DTE' : ' sin DTE'}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
          {dte.head_count} declaradas · {dte.received_count} recibidas · {identifying ? `${expected} sin caravana` : `${expected} en tránsito`}
        </Typography>
        {identifying ? (
          <Typography variant="body2" sx={{ mt: 1.5, fontWeight: 600 }}>
            {reception.arrivalDate ? `Llegaron el ${formatDate(reception.arrivalDate)}` : 'Ya recibidas'} · {expected} sin caravana
            <Typography component="span" variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 400 }}>
              Las caravanas entran con la fecha en que llegaron sus cabezas.
            </Typography>
          </Typography>
        ) : (
          <Stack spacing={1.5} sx={{ mt: 1.5 }}>
            <TextField
              label="Fecha de recepción"
              type="date"
              required
              variant="filled"
              value={reception.receivedAt}
              onChange={(e) => reception.setReceivedAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
              InputProps={filledInputProps}
              inputProps={{ max: reception.maxDate, min: reception.minDate }}
            />
            {reception.byCaravans ? (
              <DteCaravanCount reception={reception} />
            ) : (
              <>
                <ReceivedHeadsField expected={expected} value={reception.heads} onChange={reception.setHeads} error={reception.headsError} />
                {received != null && <HeadsComparison expected={expected} received={received} note={reception.note} onNote={reception.setNote} />}
              </>
            )}
            <ReceptionDestinationBlock
              order={order}
              destination={reception.destination}
              countOf={(key) => reception.caravansByBatch.get(key) ?? 0}
            />
            {reception.splitBatches.length > 0 && (
              <HeadsByBatchField
                batches={reception.splitBatches}
                values={reception.headsByBatch}
                onChange={reception.setBatchHeads}
                heads={reception.headsToSplit}
                withCaravans={reception.splitWithCaravans}
                error={reception.splitError}
              />
            )}
          </Stack>
        )}
      </Paper>

      {weighing}

      <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
        <Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>Resumen</Typography>
        <Stack direction="row" spacing={1.5}>
          <Figure label={identifying ? 'por identificar' : 'recibidas'} value={identifying ? expected : (received ?? 0)} />
          <Figure label="con caravana" value={caravans} tone={caravans > 0 ? 'success' : undefined} />
          <Figure label="sin caravana" value={withoutCaravan} />
          <Figure label="con lesión" value={rows.counts.injured} tone={rows.counts.injured > 0 ? 'warning' : undefined} />
        </Stack>
      </Paper>

      {reception.headerError && (
        <Alert severity="error" sx={{ borderRadius: '6px' }}>
          {reception.headerError}
        </Alert>
      )}
    </Stack>
  );
};

export default FullReceptionSidebar;
