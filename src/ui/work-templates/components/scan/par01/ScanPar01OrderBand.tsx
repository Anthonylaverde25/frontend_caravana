import React from 'react';
import { Alert, AlertTitle, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import TransferOrderStatusChip from '@/ui/transfer-orders/components/TransferOrderStatusChip';
import { TRANSFER_ORDER_STATUS_TONE } from '@/ui/transfer-orders/components/transferOrderStatusTone';
import { sheetUrl } from '@/ui/birth-orders/components/birthOrderFormat';
import type { Par01BirthOrderState } from '../../../hooks/usePar01BirthOrder';

interface ScanPar01OrderBandProps {
  order: Par01BirthOrderState;
  /** "Obtener orden de parición": the order of the sheet's service, written in the header. */
  onObtainOrder: () => void;
  isObtaining: boolean;
  isSaving: boolean;
}

/**
 * The birth order the sheet names, resolved. A sheet without a code is said out loud: confirming it
 * loads into the order of its service's calving season (opened if it is the first calving), and the
 * order can be fetched now to see it in the header. Once there is an order, its sheet is one click
 * away.
 */
export const ScanPar01OrderBand: React.FC<ScanPar01OrderBandProps> = ({ order, onObtainOrder, isObtaining, isSaving }) => {

  if (!order.code) {
    return (
      <Alert
        severity="warning"
        sx={{ borderRadius: '6px', alignItems: 'center' }}
        action={
          <Button
            size="small"
            variant="contained"
            color="warning"
            disabled={isSaving || isObtaining}
            startIcon={isObtaining ? <CircularProgress size={14} color="inherit" /> : <FuseSvgIcon size={16}>heroicons-outline:clipboard-document-check</FuseSvgIcon>}
            onClick={onObtainOrder}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px', whiteSpace: 'nowrap' }}
          >
            {isObtaining ? 'Generando orden…' : 'Obtener orden de parición'}
          </Button>
        }
      >
        <AlertTitle sx={{ fontWeight: 600 }}>La planilla no trae número de orden de parición</AlertTitle>
        No hace falta escribirlo: al confirmar, los partos se cargan en la orden de parición del servicio de estas vacas (si es el primer
        parto, se abre con todas sus preñadas). Con «Obtener orden de parición» ves su código en el encabezado antes de confirmar.
      </Alert>
    );
  }

  if (order.isLoading) {
    return (
      <Stack direction="row" spacing={1} alignItems="center">
        <CircularProgress size={14} />
        <Typography variant="caption" color="text.secondary">
          Buscando la orden {order.code}…
        </Typography>
      </Stack>
    );
  }

  if (!order.order) {
    return (
      <Alert severity="error" sx={{ borderRadius: '6px' }}>
        La planilla trae el código <strong>{order.code}</strong> y no existe ninguna orden de parición con ese código. Corregí la lectura en el
        encabezado, o borralo si la planilla se llenó sin orden.
      </Alert>
    );
  }

  const found = order.order;
  const tone = `tone.${TRANSFER_ORDER_STATUS_TONE[found.status]}`;

  return (
    <Box>
      <Box
        sx={{
          p: 1.5,
          borderRadius: '8px',
          border: '1px solid', borderColor: `${tone}.main`,
          borderLeftWidth: 4,
          bgcolor: `${tone}.soft`
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
          <FuseSvgIcon size={18} sx={{ color: `${tone}.main` }}>
            heroicons-outline:clipboard-document-check
          </FuseSvgIcon>
          <Typography sx={{ fontWeight: 600, fontFamily: 'monospace', letterSpacing: '0.5px' }}>Orden {found.code}</Typography>
          <TransferOrderStatusChip status={found.status} />
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {found.pending_head_count} de {found.head_count} vientres pendientes
            {found.overdue_head_count > 0 ? ` · ${found.overdue_head_count} con parto vencido` : ''}
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Button
            size="small"
            variant="outlined"
            href={sheetUrl(found.id)}
            target="_blank"
            rel="noopener"
            startIcon={<FuseSvgIcon size={16}>heroicons-outline:printer</FuseSvgIcon>}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            Imprimir planilla
          </Button>
        </Stack>
      </Box>
      {!found.is_open && (
        <Alert severity="error" sx={{ mt: 1, borderRadius: '6px' }}>
          La orden {found.code} está {found.status_label.toLowerCase()}: no admite más partos.
        </Alert>
      )}
    </Box>
  );
};

export default ScanPar01OrderBand;
