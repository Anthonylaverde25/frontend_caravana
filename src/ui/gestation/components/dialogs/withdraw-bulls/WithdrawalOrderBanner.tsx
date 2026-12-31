import React from 'react';
import { Box, Chip, Paper, Typography } from '@mui/material';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { type ServiceOrder, orderBatchLabel } from '@/features/gestation/hooks/useServiceOrders';
import { computeServiceOrderTemporalStatus } from '@/ui/gestation/utils/serviceOrderTemporalStatus';
import { formatDay } from '@/ui/gestation/utils/reproductiveVerdict';

interface WithdrawalOrderBannerProps {
  order: ServiceOrder | null;
  batch: Batch | null;
}

/**
 * Displays the service order context banner (batch, code, dates, and temporal status) inside the
 * bull withdrawal dialog.
 */
export const WithdrawalOrderBanner: React.FC<WithdrawalOrderBannerProps> = ({ order, batch }) => {
  const temporal = computeServiceOrderTemporalStatus(order);
  const start = order?.actual_start_date || order?.planned_start_date;

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: '8px',
        bgcolor: (theme) => theme.palette.background.default,
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {order?.batch_name || batch?.name || orderBatchLabel(order)}
        </Typography>
        <Chip
          label={order?.code || 'Orden'}
          size="small"
          variant="outlined"
          sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600, fontSize: 'min' }}
        />
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Inicio:{' '}
          <strong>{start ? formatDay(start) : 'Sin fecha'}</strong>
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Fin Planificado:{' '}
          <strong>{temporal.effectivePlannedEndDate ? formatDay(temporal.effectivePlannedEndDate) : '90 días'}</strong>
        </Typography>
        <Chip
          label={temporal.label}
          size="small"
          color={temporal.chipColor}
          sx={{ fontWeight: 600, height: 22, fontSize: 'min' }}
        />
      </Box>
    </Paper>
  );
};

export default WithdrawalOrderBanner;
