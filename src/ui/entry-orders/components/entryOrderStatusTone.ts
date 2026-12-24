import type { StatusTone } from '@/configs/theme/statusTones';
import type { EntryOrderStatus } from '@/features/entry-orders/types';

/** The tone of each state, the same in the tray, the detail and the external batches. */
export const ENTRY_ORDER_STATUS_TONE: Record<EntryOrderStatus, StatusTone> = {
  DRAFT: 'neutral',
  AWAITING_DTE: 'attention',
  IN_TRANSIT: 'progress',
  RECEIVED: 'attention',
  COMPLETED: 'done',
  CLOSED_INCOMPLETE: 'attention',
  CANCELLED: 'neutral'
};
