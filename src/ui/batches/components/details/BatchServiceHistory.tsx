import { Box, Chip, CircularProgress, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { formatDay } from '@/ui/gestation/utils/reproductiveVerdict';
import { unplannedExposureText } from '@/ui/gestation/utils/unplannedExposure';

interface BatchServiceHistoryProps {
  batchId: number;
  orders: ServiceOrder[];
  isLoading: boolean;
  onOpenOrder: (order: ServiceOrder) => void;
}

const STATUS_LABELS: Record<string, { label: string; color: 'default' | 'info' | 'success' | 'error' }> = {
  DRAFT: { label: 'Borrador', color: 'default' },
  APPROVED: { label: 'En curso', color: 'info' },
  SUCCESS: { label: 'Cerrado', color: 'success' },
  REJECTED: { label: 'Rechazado', color: 'error' },
  CANCELLED: { label: 'Anulado', color: 'default' },
};

/**
 * Every service the batch went through (one per campaign, newest first). Each service is an
 * order over this batch: the row shows its window and how the exposed group changed while it ran.
 */
export default function BatchServiceHistory({ batchId, orders, isLoading, onOpenOrder }: BatchServiceHistoryProps) {
  return (
    <Box>
      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <FuseSvgIcon size={18} sx={{ color: 'primary.main' }}>heroicons-outline:heart</FuseSvgIcon>
        Servicios del Lote
      </Typography>

      {isLoading ? (
        <Box sx={{ py: 3, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress size={24} />
        </Box>
      ) : orders.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
          El lote todavía no tuvo servicios.
        </Typography>
      ) : (
        <Table size="small" sx={{ border: 1, borderColor: 'divider' }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              <TableCell sx={{ fontWeight: 600 }}>Orden</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Estado</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Ventana</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="right">Vientres</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="right">Ingresaron / Salieron</TableCell>
              <TableCell sx={{ fontWeight: 600 }} align="right">Preñez</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => {
              const exposures = order.female_exposures ?? [];
              const joined = exposures.filter((e) => e.joined_after_start).length;
              const left = exposures.filter((e) => e.exit_reason === 'TRANSFERRED_OUT' || e.exit_reason === 'DEATH' || e.exit_reason === 'SALE').length;
              const unplannedHere = order.batches?.find((b) => b.batch_id === batchId)?.entry_kind === 'UNPLANNED';
              const unplanned = unplannedExposureText(order.diagnosis_summary?.unplanned);
              const status = STATUS_LABELS[order.status] ?? { label: order.status, color: 'default' as const };

              return (
                <TableRow key={order.id} hover sx={{ cursor: 'pointer' }} onClick={() => onOpenOrder(order)}>
                  <TableCell sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, color: 'primary.main' }}>
                    {order.code}
                    {unplannedHere && (
                      <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                        Con toros, sin planificar
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip label={status.label} color={status.color} size="small" variant="outlined" sx={{ fontWeight: 600, height: 22 }} />
                  </TableCell>
                  <TableCell>
                    {formatDay(order.actual_start_date || order.planned_start_date)}
                    {' → '}
                    {order.actual_end_date || order.planned_end_date ? formatDay(order.actual_end_date || order.planned_end_date) : 'en curso'}
                  </TableCell>
                  <TableCell align="right">{order.female_caravan_ids.length}</TableCell>
                  <TableCell align="right">{`${joined} / ${left}`}</TableCell>
                  <TableCell align="right">
                    {order.final_pregnancy_rate != null && !(unplannedHere && unplanned) ? `${order.final_pregnancy_rate}%` : '—'}
                    {unplanned && (
                      <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                        {unplanned}
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </Box>
  );
}
