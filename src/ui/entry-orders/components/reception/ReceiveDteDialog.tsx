import React, { useState } from 'react';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, IconButton, Stack, TextField, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { EntryOrder, EntryOrderDte } from '@/features/entry-orders/types';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import DiscardChangesDialog from '../DiscardChangesDialog';
import { dteLabel } from '../entryOrderFormat';
import ReceivedHeadsField, { HeadsComparison } from './ReceivedHeadsField';
import HeadsByBatchField from './HeadsByBatchField';
import ReceptionDestinationBlock from './ReceptionDestinationBlock';
import DestinationPaddockField from '@/ui/paddocks/components/shared/DestinationPaddockField';
import PendingDestinationPaddockDialog from '@/ui/paddocks/components/shared/PendingDestinationPaddockDialog';
import { useDestinationPaddocks } from '@/ui/paddocks/components/shared/useDestinationPaddocks';
import { receptionDestinationBatchIds } from './receptionPaddocks';
import { useDteReception } from './useDteReception';

interface ReceiveDteDialogProps {
  order: EntryOrder;
  /** The DTE being received, or null when closed. */
  dte: EntryOrderDte | null;
  onClose: () => void;
}

const filledSx = { '& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px' } } as const;

/**
 * "Recibir" on one DTE, by head: the DTE declares head, not caravans, so receiving it by hand is
 * confirming how many head arrived ("Cabezas recibidas"). That closes the DTE, and a count other
 * than the head in transit raises an incident instead of blocking. The head are left without
 * caravan: they are identified later with "Cargar caravanas" (or the ING-03), on the full screen.
 * Receiving and identifying at once is "Recibir y registrar caravanas", with the weights.
 */
export const ReceiveDteDialog: React.FC<ReceiveDteDialogProps> = ({ order, dte, onClose }) => {
  const paddocks = useDestinationPaddocks();
  const reception = useDteReception(order, dte, () => {
    void paddocks.placeOn(reception.arrivalDate ?? reception.receivedAt);
    onClose();
  });
  const destinationBatchIds = receptionDestinationBatchIds(reception.destination);
  const { expected, received } = reception;
  const [confirmingClose, setConfirmingClose] = useState(false);

  const requestClose = () => {
    if (reception.isPending) return;
    if (reception.isDirty) setConfirmingClose(true);
    else onClose();
  };

  return (
    <>
    <Dialog open={dte != null} onClose={requestClose} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}>
      <Box sx={{ py: 1.5, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
        <Box>
          <Typography variant="h6" sx={{ fontSize: 'section', fontWeight: 600 }}>
            Recibir · {dte ? dteLabel(dte) : ''}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {order.code} · {dte?.head_count} declaradas · {dte?.received_count} recibidas · {expected} en tránsito
          </Typography>
        </Box>
        <IconButton onClick={requestClose} size="small" disabled={reception.isPending} sx={{ color: 'primary.main' }}>
          <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
        </IconButton>
      </Box>

      <DialogContent sx={{ px: 3, py: 2 }}>
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={2} alignItems="flex-start">
            <TextField
              label="Fecha de recepción"
              type="date"
              required
              size="small"
              variant="filled"
              value={reception.receivedAt}
              onChange={(e) => reception.setReceivedAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
              InputProps={{ disableUnderline: true }}
              inputProps={{ max: reception.maxDate, min: reception.minDate }}
              sx={{ ...filledSx, width: 200 }}
            />
            <ReceivedHeadsField expected={expected} value={reception.heads} onChange={reception.setHeads} error={reception.headsError} />
          </Stack>
          {received != null && (
            <HeadsComparison
              expected={expected}
              received={received}
              note={reception.note}
              onNote={reception.setNote}
            />
          )}
          <ReceptionDestinationBlock order={order} destination={reception.destination} byCountOnly />
          <DestinationPaddockField destinationBatchIds={destinationBatchIds} value={paddocks.choices} onChange={paddocks.setChoices} />
          {reception.splitBatches.length > 0 && (
            <HeadsByBatchField
              batches={reception.splitBatches}
              values={reception.headsByBatch}
              onChange={reception.setBatchHeads}
              heads={reception.headsToSplit}
              withCaravans={false}
              error={reception.splitError}
            />
          )}
          <EmployeeAssigneeSelect
            size="small"
            label="Operario que recibió en campo (opcional)"
            emptyLabel="Sin indicar"
            value={reception.completedByEmployeeId}
            onChange={reception.setCompletedByEmployeeId}
            helperText="Precompletado automáticamente; cambialo sólo si la recibió otro operario."
          />
          {reception.headerError && (
            <Alert severity="error" sx={{ py: 0, borderRadius: '6px' }}>
              {reception.headerError}
            </Alert>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ py: 1.5, px: 3, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider', gap: 1.5 }}>
        {received != null && (
          <Typography variant="body2" color="text.secondary" sx={{ mr: 'auto' }}>
            {received} recibidas, sin caravana
          </Typography>
        )}
        <Button onClick={requestClose} disabled={reception.isPending} sx={{ fontWeight: 600, textTransform: 'none' }}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          disableElevation
          disabled={reception.isPending}
          onClick={() => reception.submit()}
          sx={{ px: 4, fontWeight: 600, borderRadius: '6px', textTransform: 'none', whiteSpace: 'nowrap' }}
        >
          {reception.isPending ? 'Registrando…' : 'Registrar recepción'}
        </Button>
      </DialogActions>

      <DiscardChangesDialog
        open={confirmingClose}
        detail="Se pierden las cabezas cargadas."
        onKeep={() => setConfirmingClose(false)}
        onDiscard={() => {
          setConfirmingClose(false);
          onClose();
        }}
      />
    </Dialog>
    <PendingDestinationPaddockDialog pending={paddocks.pending} onClose={paddocks.donePending} />
    </>
  );
};

export default ReceiveDteDialog;
