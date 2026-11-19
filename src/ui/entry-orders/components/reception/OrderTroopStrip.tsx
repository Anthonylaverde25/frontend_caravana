import React from 'react';
import { Box, Divider, Paper, Stack, Typography } from '@mui/material';
import type { EntryOrder } from '@/features/entry-orders/types';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import { destinationOf, troopOf } from '../entryOrderFormat';

interface OrderTroopStripProps {
  order: EntryOrder;
  /** The destination being decided on screen, shown instead of the order's until it is saved. */
  destinationLabel?: string;
}

const StripField: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <Box sx={{ minWidth: 0 }}>
    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600, lineHeight: 1.2 }}>
      {label}
    </Typography>
    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.84rem', overflowWrap: 'anywhere' }}>
      {value}
    </Typography>
  </Box>
);

/** "180 kg (160–200)": what the seller declared, or null when the order has no weight. */
export const declaredWeightOf = (order: Pick<EntryOrder, 'estimated_weight' | 'min_weight' | 'max_weight'>): string | null => {
  if (order.estimated_weight == null) return null;

  const range = order.min_weight != null || order.max_weight != null ? ` (${order.min_weight ?? '—'}–${order.max_weight ?? '—'})` : '';

  return `${order.estimated_weight} kg${range}`;
};

/**
 * "Tropa comprada" strip over the reception of an order, like the one over "Registrar ingreso":
 * who sold it, what was bought, where it goes and the weight the seller declared — read-only, as a
 * reference for the weighing at the chute, never taken as the animals' weight.
 */
export const OrderTroopStrip: React.FC<OrderTroopStripProps> = ({ order, destinationLabel }) => {
  const declaredWeight = declaredWeightOf(order);

  return (
    <Paper variant="outlined" sx={{ px: 2, py: 1.25, borderRadius: '8px' }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={{ xs: 1, sm: 2.5 }} flexWrap="wrap" useFlexGap>
        <Typography sx={{ ...sectionTitleSx, flexShrink: 0 }}>Tropa comprada</Typography>
        <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
        <StripField label="Proveedor" value={order.provider.name ?? '—'} />
        <StripField label="Tropa" value={troopOf(order)} />
        <StripField label="Peso declarado" value={declaredWeight ? `${declaredWeight} · referencia` : 'Sin declarar'} />
        <StripField label="Lote destino" value={destinationLabel ?? destinationOf(order)} />
      </Stack>
    </Paper>
  );
};

export default OrderTroopStrip;
