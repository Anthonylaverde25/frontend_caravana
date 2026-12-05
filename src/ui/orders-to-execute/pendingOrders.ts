import type { BirthOrderSummary } from '@/features/birth-orders/types';
import type { EntryOrderSummary } from '@/features/entry-orders/types';
import type { ExitOrderSummary } from '@/features/exit-orders/types';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import type { TransferOrderSummary } from '@/features/transfer-orders/types';
import type { WeaningOrderSummary } from '@/features/weaning-orders/types';

export type PendingOrderKind = 'ENTRY' | 'EXIT' | 'TRANSFER' | 'BIRTH' | 'WEANING' | 'SERVICE';

export type PendingOrdersAssigneeFilter = 'ALL' | 'MINE' | 'UNASSIGNED' | number;

/** One order waiting for the field, whatever its type, read the same way in the tray. */
export interface PendingOrderRow {
	key: string;
	kind: PendingOrderKind;
	id: number;
	code: string;
	/** Who the animals come from or go to, or the batches they move between. */
	counterpart: string;
	/** Structured assigned staff member. */
	assignee: { id: number; name: string | null } | null;
	/** Display label for the responsible person, falling back to legacy free-text when unlinked. */
	responsableLabel: string | null;
	/** The date the field works with: purchase, exit, movement, calving, weaning, or service start. */
	date: string | null;
	statusLabel: string;
	/** What is left to do, in the field's words. */
	todo: string;
	url: string;
}

export const KIND_LABELS: Record<PendingOrderKind, string> = {
	ENTRY: 'Ingreso',
	EXIT: 'Egreso',
	TRANSFER: 'Traslado',
	BIRTH: 'Parición',
	WEANING: 'Destete',
	SERVICE: 'Servicio'
};

const countOf = (count: number, singular: string, plural: string): string =>
	`${count} ${count === 1 ? singular : plural}`;

const batchNames = (batches: { name: string | null }[], fallback: string): string => {
	const names = batches.map((b) => b.name).filter((name): name is string => Boolean(name));

	return names.length > 0 ? names.join(', ') : fallback;
};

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
				todo: `Cargar ${countOf(order.pending_count, 'animal', 'animales')}`,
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
				todo: `Mover ${countOf(order.pending_head_count, 'animal', 'animales')}`,
				url: `/transfer-orders?orderId=${order.id}`
			}
		: null;

const fromBirth = (order: BirthOrderSummary): PendingOrderRow | null => {
	if (!order.is_open) return null;

	const overdue =
		order.overdue_head_count > 0
			? ` · ${countOf(order.overdue_head_count, 'atrasada', 'atrasadas')}`
			: '';

	return {
		key: `BIRTH-${order.id}`,
		kind: 'BIRTH',
		id: order.id,
		code: order.code,
		counterpart: batchNames(order.source_batches, 'Parición'),
		assignee: order.assignee ?? null,
		responsableLabel: order.assignee?.name ?? order.responsable ?? null,
		date: order.period_start ?? order.emitted_at?.slice(0, 10) ?? null,
		statusLabel: order.status_label,
		todo: `Registrar ${countOf(order.pending_head_count, 'madre pendiente', 'madres pendientes')}${overdue}`,
		url: `/birth-orders?orderId=${order.id}`
	};
};

const fromWeaning = (order: WeaningOrderSummary): PendingOrderRow | null =>
	order.is_open
		? {
				key: `WEANING-${order.id}`,
				kind: 'WEANING',
				id: order.id,
				code: order.code,
				counterpart: `${batchNames(order.source_batches, 'Lote')} → ${order.destination_activity.name ?? 'otra actividad'}`,
				assignee: order.assignee ?? null,
				responsableLabel: order.assignee?.name ?? order.responsable ?? null,
				date: order.weaning_date,
				statusLabel: order.status_label,
				todo: `Destetar ${countOf(order.pending_head_count, 'cría', 'crías')}`,
				url: `/weaning-orders?orderId=${order.id}`
			}
		: null;

const SERVICE_STATUS_LABELS: Record<string, string> = {
	PLANNED: 'Planificada',
	APPROVED: 'En servicio',
	BULLS_WITHDRAWN: 'Torada retirada',
	SERVICE_ENDED: 'Servicio finalizado'
};

const fromService = (order: ServiceOrder): PendingOrderRow | null => {
	const statusLabel = SERVICE_STATUS_LABELS[order.status];

	if (!statusLabel) return null;

	const isAi = order.service_method === 'AI';
	const females = order.female_caravan_ids?.length ?? 0;
	const pendingTacto = order.diagnosis_summary?.pending ?? 0;

	let todo: string;

	if (order.status === 'PLANNED') {
		todo = females > 0 ? `Iniciar servicio (${countOf(females, 'vientre', 'vientres')})` : 'Iniciar servicio';
	} else if (order.status === 'APPROVED') {
		todo = isAi
			? `Inseminar / cerrar servicio (${countOf(females, 'vientre', 'vientres')})`
			: `Seguimiento / retirar torada (${countOf(females, 'vientre', 'vientres')})`;
	} else {
		todo =
			pendingTacto > 0
				? `Cargar tacto (${countOf(pendingTacto, 'pendiente', 'pendientes')})`
				: 'Cerrar diagnóstico de preñez';
	}

	const batchLabel = order.batch_name ?? `Lote #${order.batch_id}`;

	return {
		key: `SERVICE-${order.id}`,
		kind: 'SERVICE',
		id: order.id,
		code: order.code,
		counterpart: isAi ? `${batchLabel} · IA` : batchLabel,
		assignee: order.assignee ?? null,
		responsableLabel: order.assignee?.name ?? null,
		date: order.actual_start_date ?? order.planned_start_date ?? null,
		statusLabel,
		todo,
		url: `/gestation/services/${isAi ? 'insemination' : 'conventional'}?orderId=${order.id}`
	};
};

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

export interface PendingOrderSources {
	entries: EntryOrderSummary[];
	exits: ExitOrderSummary[];
	transfers: TransferOrderSummary[];
	births: BirthOrderSummary[];
	weanings: WeaningOrderSummary[];
	services: ServiceOrder[];
}

/**
 * Everything firm and not yet carried out, oldest date first: what the field should do next.
 * Drafts, finished and cancelled orders stay out.
 */
export function buildPendingOrders({
	entries,
	exits,
	transfers,
	births,
	weanings,
	services
}: PendingOrderSources): PendingOrderRow[] {
	const rows = [
		...entries.map(fromEntry),
		...exits.map(fromExit),
		...transfers.map(fromTransfer),
		...births.map(fromBirth),
		...weanings.map(fromWeaning),
		...services.map(fromService)
	].filter((row): row is PendingOrderRow => row !== null);

	return rows.sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999') || a.code.localeCompare(b.code));
}
