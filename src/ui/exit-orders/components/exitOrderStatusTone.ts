import type { StatusTone } from '@/configs/theme/statusTones';
import type { ExitOrderStatus } from '@/features/exit-orders/types';

/** The tone of each state, the same in the tray, the drawer and the herd. */
export const EXIT_ORDER_STATUS_TONE: Record<ExitOrderStatus, StatusTone> = {
	ISSUED: 'progress',
	PARTIAL: 'attention',
	EXECUTED: 'done',
	CLOSED_INCOMPLETE: 'attention',
	CANCELLED: 'neutral'
};
