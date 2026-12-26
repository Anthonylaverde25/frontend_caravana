import type { TransferOrderStatus } from '@/core/transfer-orders/domain/entities/TransferOrder';

export type * from '@/core/transfer-orders/domain/entities/TransferOrder';

/** To name a status before any order exists (the filters); an order brings its `status_label`. */
export const TRANSFER_ORDER_STATUS_LABELS: Record<TransferOrderStatus, string> = {
  DRAFT: 'Borrador',
  ISSUED: 'Emitida',
  PARTIAL: 'Parcial',
  EXECUTED: 'Ejecutada',
  CLOSED_INCOMPLETE: 'Cerrada incompleta',
  CANCELLED: 'Anulada'
};

/** The API's domain error body: a message and a stable code. */
export const transferOrderErrorMessage = (error: unknown, fallback: string): string => {
  const body = (error as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } })?.response
    ?.data;

  return body?.errors ? (Object.values(body.errors)[0]?.[0] ?? fallback) : (body?.message ?? fallback);
};
