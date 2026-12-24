import React from 'react';
import { Box, Tooltip } from '@mui/material';
import StatusTag from '@/components/status-tag/StatusTag';
import { ENTRY_ORDER_STATUS_LABELS, EntryOrderStatus } from '@/features/entry-orders/types';
import { ENTRY_ORDER_STATUS_TONE } from './entryOrderStatusTone';

/** The counters the chip reads to tell how far the order got. */
export interface EntryOrderProgress {
  head_count: number;
  with_dte_count: number;
  in_transit_count: number;
  /** Head received by count whose caravan is still to write. */
  uncaravaned_count?: number;
  open_incidents_count: number;
  /** Deviations from the plan not reviewed yet. */
  open_deviations_count?: number;
  /** Null on a draft never confirmed: cancelled, it was discarded, not a purchase that fell through. */
  confirmed_at?: string | null;
}

/** A draft thrown away before confirming: nothing was bought, so it is not an "Anulada" purchase. */
export const isDiscardedDraft = (status: EntryOrderStatus, progress?: EntryOrderProgress): boolean =>
  status === 'CANCELLED' && progress !== undefined && progress.confirmed_at === null;

/**
 * The status says what the order waits for; the progress how far it got: "En espera de DTE · 25
 * de 40" once some DTE arrived, "En tránsito · 15 por recibir", "Recibida · 10 por identificar".
 */
export const entryOrderStatusLabel = (status: EntryOrderStatus, progress?: EntryOrderProgress): string => {
  const base = ENTRY_ORDER_STATUS_LABELS[status];

  if (!progress) return base;
  if (isDiscardedDraft(status, progress)) return 'Descartado';
  if (status === 'AWAITING_DTE' && progress.with_dte_count > 0) return `${base} · ${progress.with_dte_count} de ${progress.head_count}`;
  if (status === 'IN_TRANSIT') return `${base} · ${progress.in_transit_count} por recibir`;
  if (status === 'RECEIVED') return `Recibida · ${progress.uncaravaned_count ?? 0} por identificar`;

  return base;
};

/** Head moved without the paper: a reminder, never a block. The same mark as an exit order. */
export const WithoutDteChip: React.FC = () => (
  <Tooltip title="Falta el DTE: es obligatorio. Cargalo para poder recibir sus cabezas.">
    <Box component="span" sx={{ display: 'inline-flex' }}>
      <StatusTag tone="attention">Sin DTE</StatusTag>
    </Box>
  </Tooltip>
);

interface EntryOrderStatusChipProps {
  status: EntryOrderStatus;
  progress?: EntryOrderProgress;
  hideIncidents?: boolean;
}

export const EntryOrderStatusChip: React.FC<EntryOrderStatusChipProps> = ({ status, progress, hideIncidents = false }) => {
  const incidents = hideIncidents ? 0 : (progress?.open_incidents_count ?? 0);
  const deviations = hideIncidents ? 0 : (progress?.open_deviations_count ?? 0);
  const tag = <StatusTag tone={ENTRY_ORDER_STATUS_TONE[status]}>{entryOrderStatusLabel(status, progress)}</StatusTag>;

  if (incidents === 0 && deviations === 0) return tag;

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
      {tag}
      {deviations > 0 && (
        <Tooltip title="Entraron animales a otro lote que el planificado, o cambió el plan: revisalo en el detalle.">
          <Box component="span" sx={{ display: 'inline-flex' }}>
            <StatusTag tone="attention">{deviations === 1 ? '1 desvío' : `${deviations} desvíos`}</StatusTag>
          </Box>
        </Tooltip>
      )}
      {incidents > 0 && (
        <Tooltip title="Hay que revisarlas con el proveedor; no frenan la orden.">
          <Box component="span" sx={{ display: 'inline-flex' }}>
            <StatusTag tone="attention">{incidents === 1 ? '1 novedad' : `${incidents} novedades`}</StatusTag>
          </Box>
        </Tooltip>
      )}
    </Box>
  );
};

export default EntryOrderStatusChip;
