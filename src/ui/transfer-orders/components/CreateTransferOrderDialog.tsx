import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Button, Dialog, DialogActions, DialogContent, IconButton, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useTransferOrders } from '@/features/transfer-orders/hooks/useTransferOrders';
import type { TransferOrderSummary } from '@/features/transfer-orders/types';
import { transferSheetUrl, type TransferSheetMode } from '@/ui/activities/hooks/useActivityTransferRoute';
import { useTransferOrderFormOptions } from '../hooks/useTransferOrderFormOptions';
import TransferOrderSourceFields from './create/TransferOrderSourceFields';

interface CreateTransferOrderDialogProps {
  open: boolean;
  onClose: () => void;
  /** `register`: the sheet opens to record a movement that already happened. */
  intent?: TransferSheetMode;
}

const COPY: Record<TransferSheetMode, { title: string; hint: string; action: string }> = {
  order: {
    title: 'Nueva orden de transferencia',
    hint: 'En la transferencia del lote elegís los animales, la categoría destino y el lote destino de cada uno, y emitís la orden.',
    action: 'Armar la orden'
  },
  register: {
    title: 'Registrar transferencia',
    hint: 'Un movimiento que ya se hizo en el campo: marcás los animales que se movieron, su lote destino, su categoría y lo que se midió en la manga.',
    action: 'Elegir los animales'
  }
};

/**
 * "Crear orden de transferencia": the source activity and batch only. The animals, their target
 * category and their destination batch are decided on the production sheet's "Transferir entre
 * actividades", which this dialog opens. It creates nothing.
 *
 * Open orders of the batch do not block a new one (only an animal in two open orders is refused);
 * they are listed so the user can go to one instead of building it twice.
 */
export const CreateTransferOrderDialog: React.FC<CreateTransferOrderDialogProps> = ({ open, onClose, intent = 'order' }) => {
  const copy = COPY[intent];
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { sourceActivities } = useTransferOrderFormOptions();

  const [sourceActivityId, setSourceActivityId] = useState<number | ''>('');
  const [sourceBatchId, setSourceBatchId] = useState<number | ''>('');

  useEffect(() => {
    if (!open) return;

    setSourceActivityId('');
    setSourceBatchId('');
  }, [open]);

  const { data: batchOrders = [] } = useTransferOrders({ sourceBatchId: sourceBatchId || null });
  const openOrders =
    sourceBatchId === ''
      ? []
      : batchOrders.filter((order) => order.source_batch.id === sourceBatchId && (order.is_open || order.is_editable));

  const changeSourceActivity = (activityId: number | '') => {
    setSourceActivityId(activityId);
    setSourceBatchId('');
  };

  const openActiveOrder = (order: TransferOrderSummary) => {
    onClose();
    navigate(`/transfer-orders?orderId=${order.id}`);
  };

  // Checked on click, never by disabling the button.
  const proceed = () => {
    if (sourceBatchId === '') {
      enqueueSnackbar('Elegí el lote de origen.', { variant: 'warning' });
      return;
    }

    onClose();
    navigate(transferSheetUrl(sourceBatchId, intent));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: '8px', boxShadow: 1, bgcolor: 'background.paper' } }}
    >
      <Box
        sx={{
          p: 2,
          px: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        <Typography variant="h6" sx={{ fontSize: 'section', fontWeight: 600, color: 'text.primary' }}>
          {copy.title}
        </Typography>
        <IconButton onClick={onClose} size="small" sx={{ color: 'primary.main' }}>
          <FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <TransferOrderSourceFields
          activities={sourceActivities}
          activityId={sourceActivityId}
          onActivityChange={changeSourceActivity}
          batchId={sourceBatchId}
          onBatchChange={setSourceBatchId}
          openOrders={openOrders}
          onOpenOrder={openActiveOrder}
        />

        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.4 }}>
          {copy.hint}
        </Typography>
      </DialogContent>

      <DialogActions
        sx={{
          p: 2,
          px: 3,
          bgcolor: 'background.default',
          borderTop: 1,
          borderColor: 'divider',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Button onClick={onClose} variant="text" sx={{ fontWeight: 600, color: 'primary.main', textTransform: 'none' }}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={proceed}
          endIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-right</FuseSvgIcon>}
          sx={{
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            px: 3.5,
            fontWeight: 600,
            borderRadius: '6px',
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': { bgcolor: 'primary.dark' }
          }}
        >
          {copy.action}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateTransferOrderDialog;
