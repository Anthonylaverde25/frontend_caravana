import React, { useState, useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Button,
  Typography,
  Stack,
  Stepper,
  Step,
  StepLabel,
  CircularProgress,
  Box,
  Divider,
} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useSnackbar } from 'notistack';
import { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { Batch } from '@/core/batches/domain/entities/Batch';
import { ServiceOrder, servesBatch, firstServedBatchId } from '@/features/gestation/hooks/useServiceOrders';
import { useReplaceServiceBull } from '@/features/gestation/hooks/useReplaceServiceBull';

import RetiredBullSummaryCard from './RetiredBullSummaryCard';
import ReplacementReasonSelector from './ReplacementReasonSelector';
import ReplacementDestinationStep from './ReplacementDestinationStep';
import ReplacementBullSelector from './ReplacementBullSelector';
import { useBullOriginDestination } from './useBullOriginDestination';
import { localDateTimeNow, stayCloseDateError } from './stayCloseDate';

interface ReplaceServiceBullDialogProps {
  open: boolean;
  onClose: () => void;
  bull: Caravan | null;
  order: ServiceOrder | null;
  batches: Batch[];
  caravans: Caravan[];
  onSuccess?: () => void;
}

const STEPS = ['Diagnóstico y Destino', 'Toro Suplente y Confirmación'];

export const ReplaceServiceBullDialog: React.FC<ReplaceServiceBullDialogProps> = ({
  open,
  onClose,
  bull,
  order,
  batches,
  caravans,
  onSuccess,
}) => {
  const [activeStep, setActiveStep] = useState(0);

  // Form states
  const [reason, setReason] = useState('LAMENESS_FOOT');
  const [replacementDate, setReplacementDate] = useState(localDateTimeNow);
  const [notes, setNotes] = useState('');
  const [replacementMaleId, setReplacementMaleId] = useState<number | null>(null);

  const { mutate: replaceBull, isPending } = useReplaceServiceBull();
  const { enqueueSnackbar } = useSnackbar();

  // The outgoing bull's stay in this order opened on this day; it cannot close before it.
  const joinedAt = order?.male_details?.find((m) => m.male_caravan_id === bull?.id)?.joined_at ?? null;

  // Where the outgoing bull can go: any own active batch other than the one in service.
  const destinationBatches = useMemo(
    () => batches.filter((b) => b.isActive() && !b.provider_id && !b.is_system && !(order && servesBatch(order, b.id))),
    [batches, order]
  );

  // The batch the bull came from, as his movements record it; unknown stays unknown.
  const destination = useBullOriginDestination(open, order?.id, bull?.id, destinationBatches);
  const { destinationBatchId, originBatch: defaultDonorBatch } = destination;

  // Reset form when opened with a new bull
  useEffect(() => {
    if (open && bull) {
      setActiveStep(0);
      setReason('LAMENESS_FOOT');
      setReplacementDate(localDateTimeNow());
      setNotes('');
      setReplacementMaleId(null);
    }
  }, [open, bull]);

  const activeFemaleIds = useMemo(() => {
    if (order?.female_exposures && order.female_exposures.length > 0) {
      return order.female_exposures
        .filter((e) => e.reproductive_status !== 'EXITED')
        .map((e) => e.female_caravan_id);
    }
    return order?.female_caravan_ids ?? [];
  }, [order]);

  // Exclude caravans already in this order or the retired bull itself
  const excludeCaravanIds = useMemo(() => {
    const list = order?.all_male_caravan_ids ? [...order.all_male_caravan_ids] : (order?.male_caravan_ids ? [...order.male_caravan_ids] : []);
    if (bull && !list.includes(bull.id)) list.push(bull.id);
    return list;
  }, [order, bull]);

  // Validated on click: a valid day, and a batch to go to for a bull that leaves alive.
  const handleNext = () => {
    const dateError = stayCloseDateError(replacementDate, joinedAt);
    if (dateError) {
      enqueueSnackbar(dateError, { variant: 'warning' });
      return;
    }
    if (!destination.validate(reason)) return;
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = () => {
    if (!order || !bull || !replacementMaleId) return;

    replaceBull(
      {
        serviceOrderId: order.id,
        retired_male_caravan_id: bull.id,
        replacement_male_caravan_id: replacementMaleId,
        replacement_date: replacementDate,
        reason,
        destination_batch_id: reason === 'DEATH' ? null : destinationBatchId,
        notes: notes.trim() || null,
      },
      {
        onSuccess: () => {
          onClose();
          if (onSuccess) onSuccess();
        },
        onError: (error: any) =>
          enqueueSnackbar(error?.response?.data?.message ?? 'No se pudo sustituir el toro.', { variant: 'error' }),
      }
    );
  };

  if (!bull || !order) return null;

  return (
    <Dialog
      open={open}
      onClose={isPending ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      // Anchored to the top, not centred: the selection notice must not move the buttons.
      sx={{ '& .MuiDialog-container': { alignItems: 'flex-start' } }}
      PaperProps={{
        sx: {
          borderRadius: '8px',
          boxShadow: 1,
          mt: 4,
        },
      }}
    >
      {/* Encabezado Canónico */}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 3,
          py: 2,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
            Sustituir Reproductor en Servicio
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Orden {order.code} • Reporte de novedad clínica y reemplazo de torada
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} disabled={isPending}>
          <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
        </IconButton>
      </DialogTitle>

      {/* Stepper Superior */}
      <Box sx={{ px: 3, pt: 2.5, pb: 1 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{label}</Typography>
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      <Divider sx={{ my: 1 }} />

      {/* Contenido del Modal */}
      <DialogContent sx={{ px: 3, py: 2 }}>
        {activeStep === 0 && (
          <Stack spacing={2.5}>
            <RetiredBullSummaryCard
              bull={bull}
              originalDonorBatchName={defaultDonorBatch?.name}
            />

            <ReplacementReasonSelector
              selectedReason={reason}
              onSelectReason={setReason}
            />

            <ReplacementDestinationStep
              batches={destinationBatches}
              destinationBatchId={destinationBatchId}
              onDestinationBatchChange={destination.changeDestination}
              defaultDonorBatch={defaultDonorBatch}
              originMovedOn={destination.originMovedOn}
              destinationMissing={destination.destinationMissing}
              reason={reason}
              replacementDate={replacementDate}
              onReplacementDateChange={setReplacementDate}
              minDate={joinedAt}
              notes={notes}
              onNotesChange={setNotes}
            />
          </Stack>
        )}

        {activeStep === 1 && (
          <Stack spacing={2.5}>
            <ReplacementBullSelector
              selectedReplacementId={replacementMaleId}
              onSelectReplacementId={setReplacementMaleId}
              excludeCaravanIds={excludeCaravanIds}
              allCaravans={caravans}
              batchId={firstServedBatchId(order) ?? undefined}
              femaleCaravanIds={activeFemaleIds}
            />
          </Stack>
        )}
      </DialogContent>

      <Divider />

      {/* Barra de Acciones */}
      <DialogActions sx={{ px: 3, py: 2, justifyContent: 'space-between' }}>
        <Button
          onClick={activeStep === 0 ? onClose : handleBack}
          disabled={isPending}
          variant="outlined"
          color="inherit"
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
        >
          {activeStep === 0 ? 'Cancelar' : 'Anterior'}
        </Button>

        {activeStep === 0 ? (
          <Button
            onClick={handleNext}
            variant="contained"
            color="primary"
            disabled={!reason}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', px: 3 }}
          >
            Siguiente: Seleccionar Suplente
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="primary"
            disabled={!replacementMaleId || isPending}
            startIcon={isPending ? <CircularProgress size={18} color="inherit" /> : <FuseSvgIcon size={18}>heroicons-outline:arrows-right-left</FuseSvgIcon>}
            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '6px', px: 3 }}
          >
            {isPending ? 'Procesando Reemplazo...' : 'Confirmar Sustitución'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ReplaceServiceBullDialog;
