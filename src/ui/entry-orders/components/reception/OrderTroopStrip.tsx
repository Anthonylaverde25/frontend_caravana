import React from 'react';
import { Box, Divider, Stack, Typography } from '@mui/material';
import type { EntryOrder } from '@/features/entry-orders/types';
import { destinationOf, troopOf } from '../entryOrderFormat';

interface OrderTroopStripProps {
  order: EntryOrder;
  /** The destination being decided on screen, shown instead of the order's until it is saved. */
  destinationLabel?: string;
}

const StripField: React.FC<{ label: string; value: string; mono?: boolean }> = ({ label, value, mono }) => (
  <Box sx={{ minWidth: 0, flex: '0 1 auto', px: { sm: 2.5 }, '&:first-of-type': { pl: 0 } }}>
    <Typography
      sx={{ display: 'block', fontSize: '0.66rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'text.secondary', lineHeight: 1.4 }}
    >
      {label}
    </Typography>
    <Typography
      noWrap
      title={value}
      sx={{ fontWeight: 600, fontSize: '0.86rem', lineHeight: 1.35, ...(mono && { fontFamily: 'monospace', fontWeight: 800 }) }}
    >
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
 * Sub-header of the reception of an order, attached under the screen's bar: the order, who sold
 * it, what was bought, the weight the seller declared and where it goes, like the one over "Registrar ingreso":
 * who sold it, what was bought, where it goes and the weight the seller declared — read-only, as a
 * reference for the weighing at the chute, never taken as the animals' weight.
 */
export const OrderTroopStrip: React.FC<OrderTroopStripProps> = ({ order, destinationLabel }) => {
  const declaredWeight = declaredWeightOf(order);

  return (
    <Box sx={{ px: { xs: 2, md: 3 }, py: 1.25, bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        divider={<Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />}
        spacing={{ xs: 1, sm: 0 }}
      >
        <StripField label="Orden" value={order.code} mono />
        <StripField label="Proveedor" value={order.provider.name ?? '—'} />
        <StripField label="Tropa comprada" value={troopOf(order)} />
        <StripField label="Peso declarado" value={declaredWeight ? `${declaredWeight} · referencia` : 'Sin declarar'} />
        <StripField label="Destino" value={destinationLabel ?? destinationOf(order)} />
      </Stack>
    </Box>
  );
};

export default OrderTroopStrip;
