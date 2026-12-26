import type { CalfAtFootDecision, ExitLineStatus, ExitOrderStatus } from '@/core/exit-orders/domain/entities/ExitOrder';

export type * from '@/core/exit-orders/domain/entities/ExitOrder';
export type * from '@/core/exit-orders/domain/entities/ExitOrderPayloads';

export const EXIT_ORDER_STATUS_LABELS: Record<ExitOrderStatus, string> = {
	ISSUED: 'Emitida',
	PARTIAL: 'Parcial',
	EXECUTED: 'Ejecutada',
	CLOSED_INCOMPLETE: 'Cerrada incompleta',
	CANCELLED: 'Anulada'
};

export const EXIT_LINE_STATUS_LABELS: Record<ExitLineStatus, string> = {
	PENDING: 'Pendiente',
	EXITED: 'Salió',
	SKIPPED: 'No salió',
	VOIDED: 'Venta anulada'
};

export const CALF_DECISION_LABELS: Record<CalfAtFootDecision, string> = {
	WITH_MOTHER: 'Sale con ella',
	STAYS: 'Se queda'
};
