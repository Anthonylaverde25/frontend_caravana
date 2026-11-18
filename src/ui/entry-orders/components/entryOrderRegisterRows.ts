import type { EntryOrderSummary } from '@/features/entry-orders/types';
import { formatDateTime, tracksReception } from './entryOrderFormat';

/** Single caption line for the reception progress cell. */
export function avanceCaptionOf(order: EntryOrderSummary): string {
  if (!tracksReception(order)) {
    return order.status === 'DRAFT' ? 'Sin confirmar' : 'Sin recepción';
  }

  return [
    order.in_transit_count > 0 ? `${order.in_transit_count} cab. en tránsito` : null,
    order.missing_count > 0 ? `${order.missing_count} no llegarán` : null,
    order.with_dte_count > (order.head_count ?? 0) ? `${order.with_dte_count} con DTE` : null,
    order.in_transit_count === 0 && order.first_dte_at ? `Primer DTE ${formatDateTime(order.first_dte_at)}` : null
  ]
    .filter(Boolean)
    .join(' · ');
}

/** Warning tooltip surfaced in the status column when an order has open incidents or head without DTE. */
export function rowWarningOf(order: EntryOrderSummary): string | undefined {
  const parts: string[] = [];
  if (order.open_incidents_count > 0) {
    parts.push(order.open_incidents_count === 1 ? '1 novedad abierta con el proveedor.' : `${order.open_incidents_count} novedades abiertas con el proveedor.`);
  }
  if (order.without_dte) {
    parts.push('Cabezas ingresadas sin DTE cargado.');
  }
  return parts.length > 0 ? parts.join(' ') : undefined;
}

/** Info tooltip for closed-incomplete or cancelled orders. */
export function rowInfoOf(order: EntryOrderSummary): string | undefined {
  if (order.status === 'CANCELLED') return 'Orden anulada.';
  if (order.status === 'CLOSED_INCOMPLETE') return 'Cerrada con cabezas faltantes.';
  return undefined;
}
