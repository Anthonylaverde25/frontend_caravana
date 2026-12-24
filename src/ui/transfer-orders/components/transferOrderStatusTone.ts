import type { StatusTone } from '@/configs/theme/statusTones';
import type { TransferOrderAnimalStatus, TransferOrderStatus } from '@/features/transfer-orders/types';

/** The tone of each state, shared by the transfer, birth and weaning orders. */
export const TRANSFER_ORDER_STATUS_TONE: Record<TransferOrderStatus, StatusTone> = {
  DRAFT: 'neutral',
  ISSUED: 'progress',
  PARTIAL: 'attention',
  EXECUTED: 'done',
  CLOSED_INCOMPLETE: 'attention',
  CANCELLED: 'neutral'
};

/** How each animal of the order stands. */
export const TRANSFER_ANIMAL_STATUS: Record<TransferOrderAnimalStatus, { label: string; tone: StatusTone }> = {
  PENDING: { label: 'Pendiente', tone: 'attention' },
  MOVED: { label: 'Movida', tone: 'done' },
  SKIPPED: { label: 'No viajó', tone: 'neutral' }
};
