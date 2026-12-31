import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, IconButton, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { Batch } from '@/core/batches/domain/entities/Batch';
import { exitDestinations, localDateTimeNow, retirementOf, stayCloseDateError } from '@/core/service-orders/domain/rules/bullExit';
import { useRetireServiceBull } from '@/features/gestation/hooks/useSanitaryExposureAlerts';
import ReplacementReasonSelector from './replace-bull/ReplacementReasonSelector';
import ReplacementDestinationStep from './replace-bull/ReplacementDestinationStep';
import { useBullDestinations } from '@/features/gestation/hooks/useBullDestinations';
import { useBullOriginDestination } from './replace-bull/useBullOriginDestination';
import { useServiceOrderJuntada } from '@/features/gestation/hooks/useServiceOrderJuntada';
import { retireNotice } from './replace-bull/retireNotice';
import { useSnackbar } from 'notistack';

interface RetireServiceBullDialogProps {
  open: boolean;
  onClose: () => void;
  bull: { id: number; identification: string } | null;
  order: {
    id: number;
    code: string;
    /** The order's served batches: a retired bull never goes back to one of them. */
    batches?: { batch_id: number }[];
    male_details?: { male_caravan_id: number; status?: string; joined_at?: string | null }[];
  } | null;
  batches: Batch[];
  /** Preselected reason, e.g. SANITARY_REJECTION when opened from an exposure alert. */
  defaultReason?: string;
  onSuccess?: () => void;
}

/**
 * Takes a bull out of a running service without bringing another one in: there may be no spare
 * bull when he must leave at once. Reuses the reason and destination pieces of the replacement.
 */
export const RetireServiceBullDialog: React.FC<RetireServiceBullDialogProps> = ({
  open,
  onClose,
  bull,
  order,
  batches,
  defaultReason = 'LAMENESS_FOOT',
  onSuccess,
}) => {
  const [reason, setReason] = useState(defaultReason);
  const [retirementDate, setRetirementDate] = useState(localDateTimeNow);
  const [notes, setNotes] = useState('');
  const { mutate: retire, isPending } = useRetireServiceBull();
  const { enqueueSnackbar } = useSnackbar();
  const { data: juntada } = useServiceOrderJuntada(order?.id, open);
  const joinedAt = order?.male_details?.find((m) => m.male_caravan_id === bull?.id)?.joined_at ?? null;

  const ownBatches = useMemo(
    () => exitDestinations(batches, (order?.batches ?? []).map((served) => served.batch_id)),
    [batches, order]
  );
  const destinationsFor = useBullDestinations(ownBatches);
  const destinationBatches = useMemo(() => destinationsFor(bull ? [bull.id] : []), [destinationsFor, bull]);
  // The batch the bull came from, as his movements record it; unknown stays unknown.
  const destination = useBullOriginDestination(open, order?.id, bull?.id, destinationBatches);
  const { destinationBatchId } = destination;

  useEffect(() => {
    if (open) {
      setReason(defaultReason);
      setRetirementDate(localDateTimeNow());
      setNotes('');
    }
  }, [open, defaultReason]);

  if (!bull || !order) return null;

  const handleSubmit = () => {
    const dateError = stayCloseDateError(retirementDate, joinedAt);
    if (dateError) {
      enqueueSnackbar(dateError, { variant: 'warning' });
      return;
    }
    if (!destination.validate(reason)) return;

    retire(
      {
        orderId: order.id,
        retirement: retirementOf(bull.id, { leftAt: retirementDate, reason, destinationBatchId, notes }),
      },
      {
        onSuccess: () => {
          onClose();
          onSuccess?.();
        },
      }
    );
  };

  return (
    <Dialog open={open} onClose={isPending ? undefined : onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}>
      <Box sx={{ p: 2, px: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}>
        <Box>
          <Typography variant="h6" sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary' }}>
            Retirar {bull.identification} sin reemplazo
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Orden {order.code}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" disabled={isPending} sx={{ color: 'primary.main' }}>
          <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3 }}>
        <Stack spacing={2.5}>
          <Alert severity="info" sx={{ fontSize: 'support', py: 0.5 }}>
            {retireNotice({ orderCode: order.code, bullId: bull.id, males: order.male_details, juntada })}
          </Alert>
          <ReplacementReasonSelector selectedReason={reason} onSelectReason={setReason} />
          <ReplacementDestinationStep
            batches={destinationBatches}
            destinationBatchId={destinationBatchId}
            onDestinationBatchChange={destination.changeDestination}
            defaultDonorBatch={destination.originBatch}
            originMovedOn={destination.originMovedOn}
            destinationMissing={destination.destinationMissing}
            reason={reason}
            replacementDate={retirementDate}
            onReplacementDateChange={setRetirementDate}
            minDate={joinedAt}
            notes={notes}
            onNotesChange={setNotes}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 2, px: 3, bgcolor: 'background.default', borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button variant="text" onClick={onClose} disabled={isPending} sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={isPending}
          sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', px: 3.5, fontWeight: 600, borderRadius: '6px', textTransform: 'none', boxShadow: 'none', '&:hover': { bgcolor: 'primary.dark' } }}
        >
          {isPending ? 'Retirando...' : 'Retirar toro'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RetireServiceBullDialog;
