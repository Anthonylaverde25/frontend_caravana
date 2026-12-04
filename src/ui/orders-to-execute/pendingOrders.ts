import type { EntryOrderSummary } from '@/features/entry-orders/types';
import type { ExitOrderSummary } from '@/features/exit-orders/types';
import type { TransferOrderSummary } from '@/features/transfer-orders/types';

export type PendingOrderKind = 'ENTRY' | 'EXIT' | 'TRANSFER';

export type PendingOrdersAssigneeFilter = 'ALL' | 'MINE' | 'UNASSIGNED' | number;

/** One order waiting for the field, whatever its type, read the same way in the tray. */
export interface PendingOrderRow {
	key: string;
	kind: PendingOrderKind;
	id: number;
	code: string;
	/** Who the animals come from or go to, or the batches they move between. */
	counterpart: string;
	/** Structured assigned staff member (currently populated for entry orders in Wave 1). */
	assignee: { id: number; name: string | null } | null;
	/** Display label for the responsible person, falling back to legacy free-text when unlinked. */
	responsableLabel: string | null;
	/** The date the field works with: purchase, exit or movement. */
	date: string | null;
	statusLabel: string;
	/** What is left to do, in the field's words. */
	todo: string;
	url: string;
}

export const KIND_LABELS: Record<PendingOrderKind, string> = {
	ENTRY: 'Ingreso',
	EXIT: 'Egreso',
	TRANSFER: 'Traslado'
};

const heads = (count: number): string => `${count} ${count === 1 ? 'animal' : 'animales'}`;

const fromEntry = (order: EntryOrderSummary): PendingOrderRow | null => {
	if (!order.is_open || order.status === 'DRAFT') return null;

	const todo = order.accepts_dte
		? 'Cargar el DTE'
		: order.accepts_reception
			? `Recibir ${order.in_transit_count} cab. en tránsito`
			: order.status === 'RECEIVED'
				? 'Identificar las caravanas recibidas'
				: null;

	if (todo === null) return null;

	return {
		key: `ENTRY-${order.id}`,
		kind: 'ENTRY',
		id: order.id,
		code: order.code,
		counterpart: order.provider?.name ?? 'Proveedor sin nombre',
		assignee: order.assignee ?? null,
		responsableLabel: order.assignee?.name ?? order.responsable ?? null,
		date: order.purchase_date,
		statusLabel: order.status_label,
		todo,
		url: `/entry-orders?orderId=${order.id}`
	};
};

const fromExit = (order: ExitOrderSummary): PendingOrderRow | null =>
	order.status === 'ISSUED' || order.status === 'PARTIAL'
		? {
				key: `EXIT-${order.id}`,
				kind: 'EXIT',
				id: order.id,
				code: order.code,
				counterpart: order.buyer?.name ?? 'Sin comprador',
				assignee: order.assignee ?? null,
				responsableLabel: order.assignee?.name ?? order.responsable ?? null,
				date: order.exit_date,
				statusLabel: order.status_label,
				todo: `Cargar ${heads(order.pending_count)}`,
				url: `/exit-orders?orderId=${order.id}`
			}
		: null;

const fromTransfer = (order: TransferOrderSummary): PendingOrderRow | null =>
	order.is_open
		? {
				key: `TRANSFER-${order.id}`,
				kind: 'TRANSFER',
				id: order.id,
				code: order.code,
				counterpart: `${order.source_batch.name ?? 'Lote'} → ${order.destination_activity.name ?? 'otra actividad'}`,
				assignee: order.assignee ?? null,
				responsableLabel: order.assignee?.name ?? order.responsable ?? null,
				date: order.movement_date,
				statusLabel: order.status_label,
				todo: `Mover ${heads(order.pending_head_count)}`,
				url: `/transfer-orders?orderId=${order.id}`
			}
		: null;

export function matchesAssigneeFilter(
	row: PendingOrderRow,
	filter: PendingOrdersAssigneeFilter,
	activeEmployeeId: number | null
): boolean {
	if (filter === 'ALL') return true;
	if (filter === 'MINE') return activeEmployeeId !== null && row.assignee?.id === activeEmployeeId;
	if (filter === 'UNASSIGNED') return row.assignee === null;
	return row.assignee?.id === filter;
}

/**
 * Everything issued and not yet carried out, oldest date first: what the field should do next.
 * Drafts, finished and cancelled orders stay out.
 */
export function buildPendingOrders(
	entries: EntryOrderSummary[],
	exits: ExitOrderSummary[],
	transfers: TransferOrderSummary[]
): PendingOrderRow[] {
	const rows = [...entries.map(fromEntry), ...exits.map(fromExit), ...transfers.map(fromTransfer)].filter(
		(row): row is PendingOrderRow => row !== null
	);

	return rows.sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999') || a.code.localeCompare(b.code));
}
