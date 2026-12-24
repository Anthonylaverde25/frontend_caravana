import React from 'react';
import { Alert, Box, Paper, Stack, TextField, Typography } from '@mui/material';
import type { EntryOrder, EntryOrderDte } from '@/features/entry-orders/types';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import { filledInputProps } from '@/ui/weaning-orders/components/form/formStyles';
import { formatDate } from '../entryOrderFormat';
import ReceivedHeadsField, { HeadsComparison } from './ReceivedHeadsField';
import DteCaravanCount, { DteCaravanCountStatus } from './DteCaravanCount';
import HeadsByBatchField from './HeadsByBatchField';
import ReceptionDestinationBlock, { destinationHint } from './ReceptionDestinationBlock';
import ReceptionAsideStep from './ReceptionAsideStep';
import type { DteReception } from './useDteReception';

interface FullReceptionSidebarProps {
  order: EntryOrder;
  dte: EntryOrderDte;
  reception: DteReception;
  /** "Pesos": how the animals were weighed, the last step. */
  weighing: React.ReactNode;
  /** "Registrar viaje": the DTE of the trip, written first when it was not loaded before. */
  dteForm?: React.ReactNode;
  /** "¿A qué potrero va?" for the empty destination batches (P7). */
  paddocks?: React.ReactNode;
}

const WEIGHING_INFO =
  'Pesar es opcional. Por animal: el peso de cada uno en la columna Peso (kg). Por categoría: un promedio para las caravanas sin peso propio, que se guarda como promedio y no como pesada.';

/**
 * The side of the reception screen: one white sheet with its steps in order — what arrived, where
 * it goes, how it was weighed —, each separated by a line, never a card inside a card. One count
 * only, the DTE's (the order's is in the strip above). Receiving head in transit it asks when they
 * arrived; identifying head already received ("Cargar caravanas") that day and count are fixed:
 * the caravans enter with the day their head arrived. Sticky, so it stays beside a long grid.
 */
export const FullReceptionSidebar: React.FC<FullReceptionSidebarProps> = ({ order, dte, reception, weighing, dteForm, paddocks }) => {
  const { expected, received, caravans, rows, identifying, byCaravans } = reception;
  const withoutCaravan = Math.max(0, (identifying ? expected : (received ?? 0)) - caravans);
  const injured = rows.counts.injured;
  const dteInfo = reception.allTagged
    ? `${dte.dte_number ? `El DTE ${dte.dte_number}` : 'El DTE'} declara ${dte.head_count} cabezas: cada animal que bajó lleva su caravana, y las que no bajaron se declaran con el motivo.`
    : `${dte.dte_number ? `El DTE ${dte.dte_number}` : 'La recepción'} declara ${dte.head_count} cabezas: ${dte.received_count} ya recibidas, ${
        identifying ? `${expected} sin caravana` : `${expected} en tránsito`
      }.`;

  return (
    <Paper
      variant="outlined"
      sx={{ borderRadius: '8px', position: { lg: 'sticky' }, top: { lg: 0 }, maxHeight: { lg: 'calc(var(--page-height, 100vh) - 190px)' }, overflowY: { lg: 'auto' } }}
    >
      {dteForm && (
        <ReceptionAsideStep title="DTE del viaje" info="Obligatorio: ampara el movimiento. Si no lo tenés a mano, buscalo en SIGSA o pedíselo al vendedor.">
          {dteForm}
        </ReceptionAsideStep>
      )}

      <ReceptionAsideStep
        title={identifying ? 'Cabezas por identificar' : 'Cabezas de este DTE'}
        info={dteInfo}
        status={
          byCaravans || identifying ? (
            <DteCaravanCountStatus reception={reception} />
          ) : undefined
        }
      >
        {identifying ? (
          <Typography variant="body2" sx={{ fontSize: 'support' }}>
            {reception.arrivalDate ? `Llegaron el ${formatDate(reception.arrivalDate)}` : 'Ya recibidas'}: las caravanas entran con esa fecha.
          </Typography>
        ) : (
          <Stack spacing={1.5}>
            <TextField
              label="Fecha de recepción"
              type="date"
              required
              size="small"
              variant="filled"
              value={reception.receivedAt}
              onChange={(e) => reception.setReceivedAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
              InputProps={filledInputProps}
              inputProps={{ max: reception.maxDate, min: reception.minDate }}
            />
            {byCaravans ? (
              <DteCaravanCount reception={reception} />
            ) : (
              <>
                <ReceivedHeadsField expected={expected} value={reception.heads} onChange={reception.setHeads} error={reception.headsError} />
                {received != null && <HeadsComparison expected={expected} received={received} note={reception.note} onNote={reception.setNote} />}
              </>
            )}
          </Stack>
        )}
        {(!byCaravans && caravans > 0) || withoutCaravan > 0 || injured > 0 ? (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
            {[
              !byCaravans && caravans > 0 ? `${caravans} con caravana` : null,
              !byCaravans && withoutCaravan > 0 ? `${withoutCaravan} sin caravana` : null
            ]
              .filter(Boolean)
              .join(' · ')}
            {injured > 0 && (
              <Box component="span" sx={{ color: 'warning.dark', fontWeight: 600 }}>
                {!byCaravans && (caravans > 0 || withoutCaravan > 0) ? ' · ' : ''}
                {injured} con lesión
              </Box>
            )}
          </Typography>
        ) : null}
      </ReceptionAsideStep>

      {!identifying && (
        <ReceptionAsideStep title="Destino" info={destinationHint(reception.destination)}>
          <ReceptionDestinationBlock
            order={order}
            destination={reception.destination}
            countOf={(key) => reception.caravansByBatch.get(key) ?? 0}
            deviatedCount={reception.deviatedCaravans}
            inStep
          />
          {paddocks && <Box sx={{ mt: 1.5 }}>{paddocks}</Box>}
          {reception.splitBatches.length > 0 && (
            <Box sx={{ mt: 1.5 }}>
              <HeadsByBatchField
                batches={reception.splitBatches}
                values={reception.headsByBatch}
                onChange={reception.setBatchHeads}
                heads={reception.headsToSplit}
                withCaravans={reception.splitWithCaravans}
                error={reception.splitError}
              />
            </Box>
          )}
        </ReceptionAsideStep>
      )}

      <ReceptionAsideStep title="Pesos" info={WEIGHING_INFO}>
        {weighing}
      </ReceptionAsideStep>

      <ReceptionAsideStep
        title="Operario en campo"
        info="Se completa automáticamente con tu usuario o el responsable asignado. Cambialo en un toque si cerró la orden otro operario por relevo de turno."
      >
        <EmployeeAssigneeSelect
          size="small"
          label="Completada por"
          emptyLabel="Sin indicar"
          value={reception.completedByEmployeeId}
          onChange={reception.setCompletedByEmployeeId}
        />
      </ReceptionAsideStep>

      {reception.headerError && (
        <Box sx={{ px: 2.5, pb: 2 }}>
          <Alert severity="error" sx={{ borderRadius: '6px' }}>
            {reception.headerError}
          </Alert>
        </Box>
      )}
    </Paper>
  );
};

export default FullReceptionSidebar;
