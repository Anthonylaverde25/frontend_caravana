import React, { useMemo, useState } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useEntryOrders } from '@/features/entry-orders/hooks/useEntryOrders';
import type { EntryOrderDte, EntryOrderSummary } from '@/features/entry-orders/types';

/** Another truck of a purchase on record: its order, and its DTE when it was already loaded. */
export type TripChoice = { order: EntryOrderSummary; dte: EntryOrderDte | null };

interface OpenPurchaseNoticeProps {
  providerId: number | null | undefined;
  onTrip: (choice: TripChoice) => void;
}

const heads = (n: number) => `${n} ${n === 1 ? 'cabeza' : 'cabezas'}`;

/** DTEs of the order whose head are still on their way: a trip may be one of them. */
const inTransitDtes = (order: EntryOrderSummary) => order.dtes.filter((d) => d.pending_count > 0 && d.dte_number);

/**
 * Purchases of the provider still waiting for livestock — head without DTE, or a DTE whose head are
 * in transit — so the next truck is registered on its order instead of creating another purchase.
 */
export const openPurchasesOf = (orders: EntryOrderSummary[], providerId: number) =>
  orders.filter(
    (o) => o.provider.id === providerId && o.is_open && (o.undeclared_head_count > 0 || inTransitDtes(o).length > 0)
  );

/**
 * "Registrar ingreso" with a provider that has a purchase waiting for livestock: is this truck a
 * trip of it? Advised, never forced: "Es otra compra" goes on with a new purchase.
 */
export const OpenPurchaseNotice: React.FC<OpenPurchaseNoticeProps> = ({ providerId, onTrip }) => {
  const { data: orders = [] } = useEntryOrders(providerId != null);
  const [dismissed, setDismissed] = useState<number | null>(null);
  const open = useMemo(() => (providerId != null ? openPurchasesOf(orders, providerId) : []), [orders, providerId]);

  if (providerId == null || dismissed === providerId || open.length === 0) return null;

  const provider = open[0].provider.name ?? 'Este proveedor';

  return (
    <Alert severity="warning" icon={false} sx={{ borderRadius: '8px', '& .MuiAlert-message': { width: '100%' } }}>
      <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
        {provider} tiene {open.length === 1 ? 'una compra esperando hacienda' : `${open.length} compras esperando hacienda`}. ¿Este ingreso es un viaje de{' '}
        {open.length === 1 ? 'esa compra' : 'alguna de ellas'}?
      </Typography>
      <Stack spacing={1}>
        {open.map((order) => (
          <Box key={order.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Typography variant="body2" sx={{ flex: 1, minWidth: 240 }}>
              <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                {order.code}
              </Box>
              {` · ${order.categories.map((c) => `${c.head_count} ${c.name}`).join(' + ')} · ${order.received_count} de ${order.head_count ?? 0} recibidas`}
            </Typography>
            {inTransitDtes(order).map((dte) => (
              <Button key={dte.id} size="small" variant="contained" disableElevation onClick={() => onTrip({ order, dte })} sx={{ textTransform: 'none', fontWeight: 600 }}>
                Registrar el viaje del DTE {dte.dte_number} ({heads(dte.pending_count)})
              </Button>
            ))}
            {order.undeclared_head_count > 0 && (
              <Button size="small" variant="contained" disableElevation onClick={() => onTrip({ order, dte: null })} sx={{ textTransform: 'none', fontWeight: 600 }}>
                Registrar este viaje ahí (faltan {heads(order.undeclared_head_count)})
              </Button>
            )}
          </Box>
        ))}
        <Box>
          <Button size="small" onClick={() => setDismissed(providerId)} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Es otra compra
          </Button>
        </Box>
      </Stack>
    </Alert>
  );
};

export default OpenPurchaseNotice;
