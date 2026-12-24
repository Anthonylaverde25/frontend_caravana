import React from 'react';
import { useNavigate } from 'react-router';
import { Box, IconButton, Link, Stack, TableCell, TableRow, Tooltip, Typography } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { SheetGridStatusCell } from 'src/components/sheet-grid/SheetGridStatusCell';
import { useGridCellStyles } from 'src/components/sheet-grid/useGridCellStyles';
import { useCan } from '@/features/access/useCan';
import { Permission } from '@/core/access/permissions';
import type { EntryOrderSummary } from '@/features/entry-orders/types';
import EntryOrderStatusChip from './EntryOrderStatusChip';
import { useReceiptSheetPrint } from './useReceiptSheetPrint';
import {
  breedsOf,
  destinationCaptionOf,
  destinationOf,
  dteLabel,
  formatDate,
  originOf,
  sheetUrl,
  tracksReception,
  troopOf
} from './entryOrderFormat';
import { avanceCaptionOf, rowInfoOf, rowWarningOf } from './entryOrderRegisterRows';

interface EntryOrdersTableRowProps {
  order: EntryOrderSummary;
  index: number;
  onOpen: () => void;
  onLoadDte: () => void;
}

const CAPTION_SX = { fontSize: 'min', color: 'text.secondary', lineHeight: 1.3, display: 'block' } as const;
const PRIMARY_SX = { fontWeight: 600, fontSize: 'support', lineHeight: 1.3, color: 'text.primary' } as const;

/**
 * One entry order of the register, following the canonical SheetGrid row and two-line cell style
 * of FiscalDocumentRow: `#`, `Fecha`, `Orden`, `Origen`, `Tropa`, `Destino`, `Estado`, `Avance`,
 * `DTE`, `Planillas`, and the status mark.
 */
export const EntryOrdersTableRow: React.FC<EntryOrdersTableRowProps> = ({ order, index, onOpen, onLoadDte }) => {
  const navigate = useNavigate();
  const { indexSx, textCellSx, zebraBg } = useGridCellStyles();
  const receiptSheet = useReceiptSheetPrint();
  const canExecute = useCan()(Permission.HERD_ORDERS_EXECUTE);

  const receptionDtes = order.accepts_reception && canExecute ? order.dtes.filter((d) => d.pending_count > 0) : [];
  const activeSheet = receptionDtes.length === 1 ? order.receipt_sheets?.find((r) => r.dte_id === receptionDtes[0].id && r.is_active) : undefined;
  const receptionTooltip =
    receptionDtes.length > 1
      ? `Hoja de recepción ING-03: ${receptionDtes.length} DTE en tránsito, elegí cuál en la orden`
      : activeSheet
        ? `Hoja de recepción ING-03 · ${activeSheet.label} · ${dteLabel(activeSheet)}`
        : `Generar hoja de recepción ING-03 · ${receptionDtes[0] ? dteLabel(receptionDtes[0]) : ''}`;

  const dteNumbers = order.dtes.flatMap((d) => (d.dte_number ? [d.dte_number] : [])).join(', ');
  const stop = (action: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    action();
  };

  return (
    <TableRow hover onClick={onOpen} sx={{ cursor: 'pointer', bgcolor: index % 2 === 1 ? zebraBg : undefined }}>
      <TableCell sx={indexSx}>{index + 1}</TableCell>
      <TableCell sx={{ ...textCellSx, whiteSpace: 'nowrap' }}>{formatDate(order.purchase_date)}</TableCell>

      <TableCell sx={{ ...textCellSx, py: 0.5 }}>
        <Typography
          sx={{
            fontVariantNumeric: 'tabular-nums',
            fontWeight: 600,
            color: 'primary.main',
            fontSize: 'support',
            lineHeight: 1.3,
            textDecoration: order.status === 'CANCELLED' ? 'line-through' : undefined
          }}
        >
          {order.code}
        </Typography>
        <Typography sx={CAPTION_SX} noWrap>
          N.º {order.number}
          {order.auction_number ? ` · Subasta ${order.auction_number}` : ''}
          {order.kind === 'REGISTERED' ? ' · Ya ingresada' : ''}
        </Typography>
      </TableCell>

      <TableCell sx={{ ...textCellSx, py: 0.5, maxWidth: 230 }}>
        <Typography sx={PRIMARY_SX} noWrap title={order.provider.name ?? ''}>
          {order.provider.name ?? '—'}
        </Typography>
        <Typography sx={CAPTION_SX} noWrap title={originOf(order)}>
          {order.farm.name}
          {order.farm.renspa ? ` · ${order.farm.renspa}` : ''}
        </Typography>
      </TableCell>

      <TableCell sx={{ ...textCellSx, py: 0.5, maxWidth: 250 }}>
        <Typography sx={{ ...PRIMARY_SX, fontWeight: 500 }} noWrap title={troopOf(order)}>
          {troopOf(order)}
        </Typography>
        <Typography sx={CAPTION_SX} noWrap title={breedsOf(order)}>
          {breedsOf(order)}
        </Typography>
      </TableCell>

      <TableCell sx={{ ...textCellSx, py: 0.5, maxWidth: 185 }}>
        <Typography sx={{ ...PRIMARY_SX, fontVariantNumeric: 'tabular-nums' }} noWrap title={destinationOf(order)}>
          {destinationOf(order)}
        </Typography>
        {(order.open_deviations_count ?? 0) > 0 ? (
          // Something entered elsewhere than planned, or the plan changed: told where the destination is.
          <Typography sx={{ ...CAPTION_SX, color: 'warning.main', fontWeight: 600 }} noWrap title="Revisalo en el detalle de la orden">
            {order.open_deviations_count === 1 ? '1 desvío por revisar' : `${order.open_deviations_count} desvíos por revisar`}
          </Typography>
        ) : (
          <Typography sx={CAPTION_SX} noWrap>
            {destinationCaptionOf(order)}
          </Typography>
        )}
      </TableCell>

      <TableCell sx={textCellSx}>
        <EntryOrderStatusChip status={order.status} progress={order} hideIncidents />
      </TableCell>

      <TableCell sx={{ ...textCellSx, py: 0.5 }} align="right">
        {!tracksReception(order) ? (
          <Box component="span" sx={{ color: 'text.disabled' }}>
            —
          </Box>
        ) : (
          <Box>
            <Typography sx={{ ...PRIMARY_SX, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              {order.received_count} / {order.head_count ?? 0}
            </Typography>
            {avanceCaptionOf(order) && (
              <Typography sx={CAPTION_SX} noWrap title={avanceCaptionOf(order)}>
                {avanceCaptionOf(order)}
              </Typography>
            )}
          </Box>
        )}
      </TableCell>

      <TableCell sx={{ ...textCellSx, py: 0.5, maxWidth: 150 }} onClick={(e) => e.stopPropagation()}>
        {order.accepts_dte && canExecute ? (
          <Box>
            <Link component="button" onClick={stop(onLoadDte)} sx={{ fontWeight: 600, fontSize: 'support', lineHeight: 1.3 }}>
              Cargar DTE
            </Link>
            {order.dte_count > 0 && (
              <Typography sx={CAPTION_SX} noWrap title={dteNumbers}>
                {order.dte_count} DTE{dteNumbers ? ` · ${dteNumbers}` : ''}
              </Typography>
            )}
          </Box>
        ) : order.accepts_reception ? (
          <Box>
            {/* Head loaded "Sin DTE" are not received until their paper is attached: that is the step. */}
            <Link
              component="button"
              onClick={stop(onOpen)}
              sx={{ fontWeight: 600, fontSize: 'support', lineHeight: 1.3, ...(order.without_dte ? { color: 'warning.dark' } : {}) }}
            >
              {order.without_dte ? 'Cargar DTE' : 'Recibir'}
            </Link>
            {order.dte_count > 0 && (
              <Typography sx={CAPTION_SX} noWrap title={dteNumbers}>
                {order.dte_count} DTE{dteNumbers ? ` · ${dteNumbers}` : ''}
              </Typography>
            )}
          </Box>
        ) : !tracksReception(order) ? (
          <Box component="span" sx={{ color: 'text.disabled' }}>
            —
          </Box>
        ) : (
          <Box>
            <Typography sx={{ ...PRIMARY_SX, color: order.dte_count === 0 ? 'text.disabled' : 'text.primary' }}>
              {order.dte_count === 0 ? 'Sin DTE' : `${order.dte_count} DTE`}
            </Typography>
            {order.dte_count > 0 && dteNumbers && (
              <Typography sx={CAPTION_SX} noWrap title={dteNumbers}>
                {dteNumbers}
              </Typography>
            )}
          </Box>
        )}
      </TableCell>

      <TableCell sx={textCellSx} align="center" onClick={(e) => e.stopPropagation()}>
        <Stack direction="row" spacing={0.25} justifyContent="center">
          <Tooltip title={order.is_editable ? 'Previsualizar ING-02 (borrador: no se imprime)' : 'Abrir planilla ING-02'}>
            <IconButton size="small" aria-label={`Planilla de la orden ${order.code}`} onClick={stop(() => navigate(sheetUrl(order.id)))}>
              <FuseSvgIcon size={17}>heroicons-outline:document-text</FuseSvgIcon>
            </IconButton>
          </Tooltip>
          {receptionDtes.length > 0 && (
            <Tooltip title={receptionTooltip}>
              <IconButton
                size="small"
                color="primary"
                aria-label={`Hoja de recepción ING-03 de la orden ${order.code}`}
                disabled={receiptSheet.isPending}
                onClick={stop(() => (receptionDtes.length === 1 ? receiptSheet.open(order, receptionDtes[0]) : onOpen()))}
              >
                <FuseSvgIcon size={17}>heroicons-outline:clipboard-document-check</FuseSvgIcon>
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      </TableCell>

      <SheetGridStatusCell warning={rowWarningOf(order)} info={rowInfoOf(order)}>
        <FuseSvgIcon size={16} color="action">
          heroicons-outline:chevron-right
        </FuseSvgIcon>
      </SheetGridStatusCell>
    </TableRow>
  );
};

export default EntryOrdersTableRow;
