import React, { useMemo } from 'react';
import { alpha, Box, ButtonBase, Typography } from '@mui/material';
import type { EntryOrderSummary } from '@/features/entry-orders/types';
import { StatusDot } from '@/components/status-tag/StatusTag';
import type { StatusTone } from '@/configs/theme/statusTones';
import { isDiscardedDraft } from './EntryOrderStatusChip';
import { ENTRY_ORDER_STATUS_TONE } from './entryOrderStatusTone';
import type { EntryOrderStatusFilterValue } from './EntryOrdersStatusFilter';
import { tracksReception } from './entryOrderFormat';

interface EntryOrdersKpiStripProps {
  orders: EntryOrderSummary[];
  selected: EntryOrderStatusFilterValue;
  onSelect: (value: EntryOrderStatusFilterValue) => void;
}

interface KpiTile {
  key: EntryOrderStatusFilterValue;
  label: string;
  count: number;
  caption: string;
  dot: StatusTone | null;
}

/**
 * KPI strip at the top of /entry-orders, mirroring ServicesPhaseStrip on
 * /gestation/services/conventional: counts orders and heads per stage and acts as a quick filter.
 */
export const EntryOrdersKpiStrip: React.FC<EntryOrdersKpiStripProps> = ({ orders, selected, onSelect }) => {

  const tiles = useMemo<KpiTile[]>(() => {
    const active = orders.filter((o) => !isDiscardedDraft(o.status, o));

    let totalHeads = 0;
    let totalReceived = 0;
    let awaitingCount = 0;
    let awaitingHeads = 0;
    let inTransitCount = 0;
    let inTransitHeads = 0;
    let receivedCount = 0;
    let uncaravanedHeads = 0;
    let completedCount = 0;
    let completedHeads = 0;
    let incidentsOrders = 0;
    let incidentsOpen = 0;

    active.forEach((order) => {
      if (tracksReception(order)) {
        totalHeads += order.head_count ?? 0;
        totalReceived += order.received_count;
      }
      if (order.status === 'AWAITING_DTE') {
        awaitingCount += 1;
        awaitingHeads += order.pending_dte_count;
      } else if (order.status === 'IN_TRANSIT') {
        inTransitCount += 1;
        inTransitHeads += order.in_transit_count;
      } else if (order.status === 'RECEIVED') {
        receivedCount += 1;
        uncaravanedHeads += order.uncaravaned_count;
      } else if (order.status === 'COMPLETED') {
        completedCount += 1;
        completedHeads += order.received_count;
      }
      if (order.open_incidents_count > 0) {
        incidentsOrders += 1;
        incidentsOpen += order.open_incidents_count;
      }
    });

    return [
      {
        key: 'ALL',
        label: 'Todas',
        count: active.length,
        caption: totalHeads > 0 ? `${totalReceived} / ${totalHeads} cab. recibidas` : 'Sin cabezas declaradas',
        dot: null
      },
      {
        key: 'AWAITING_DTE',
        label: 'En espera de DTE',
        count: awaitingCount,
        caption: `${awaitingHeads} cab. esperando papel`,
        dot: ENTRY_ORDER_STATUS_TONE.AWAITING_DTE
      },
      {
        key: 'IN_TRANSIT',
        label: 'En tránsito',
        count: inTransitCount,
        caption: `${inTransitHeads} cab. en viaje`,
        dot: ENTRY_ORDER_STATUS_TONE.IN_TRANSIT
      },
      {
        key: 'RECEIVED',
        label: 'Por identificar',
        count: receivedCount,
        caption: `${uncaravanedHeads} cab. sin caravana`,
        dot: ENTRY_ORDER_STATUS_TONE.RECEIVED
      },
      {
        key: 'COMPLETED',
        label: 'Completas',
        count: completedCount,
        caption: `${completedHeads} cab. ingresadas`,
        dot: ENTRY_ORDER_STATUS_TONE.COMPLETED
      },
      {
        key: 'WITH_INCIDENTS',
        label: 'Con novedades',
        count: incidentsOrders,
        caption: incidentsOpen === 1 ? '1 novedad abierta' : `${incidentsOpen} novedades abiertas`,
        dot: ENTRY_ORDER_STATUS_TONE.CLOSED_INCOMPLETE
      }
    ];
  }, [orders]);

  return (
    <Box
      component="nav"
      aria-label="Resumen de órdenes de ingreso"
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0, 1fr))',
          sm: 'repeat(3, minmax(0, 1fr))',
          lg: `repeat(${tiles.length}, minmax(0, 1fr))`
        },
        border: 1,
        borderColor: 'divider',
        borderRadius: '8px',
        overflow: 'hidden',
        bgcolor: 'background.paper'
      }}
    >
      {tiles.map(({ key, label, count, caption, dot }) => {
        const isSelected = selected === key;

        return (
          <ButtonBase
            key={key}
            aria-pressed={isSelected}
            onClick={() => onSelect(isSelected || key === 'ALL' ? 'ALL' : key)}
            sx={(theme) => ({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 0.5,
              px: 2,
              py: 1.5,
              borderRight: 1,
              borderBottom: { xs: 1, lg: 0 },
              borderColor: 'divider',
              '&:last-of-type': { borderRight: { lg: 0 } },
              textAlign: 'left',
              bgcolor: isSelected ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
              boxShadow: isSelected ? `inset 0 -3px 0 ${theme.palette.primary.main}` : 'none',
              '&:hover': { bgcolor: isSelected ? alpha(theme.palette.primary.main, 0.1) : 'action.hover' }
            })}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              {dot && <StatusDot tone={dot} />}
              <Typography sx={{ fontSize: 'min', fontWeight: 600, color: 'text.secondary' }}>
                {label}
              </Typography>
            </Box>
            <Typography sx={{ fontSize: 'figure', fontWeight: 600, lineHeight: 1.1, color: count === 0 ? 'text.disabled' : 'text.primary' }}>
              {count}
            </Typography>
            <Typography sx={{ fontSize: 'min', color: 'text.secondary' }}>{caption}</Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
};

export default EntryOrdersKpiStrip;
