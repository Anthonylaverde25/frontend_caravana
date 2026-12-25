import type { SlimKpi } from '@/components/data-table/SlimKpiStrip';
import type { TableColumn } from '@/components/data-table/SortableHeadRow';
import type { SortValue, TableSort } from '@/components/data-table/tableSort';
import type { BirthOrderSummary } from '@/features/birth-orders/types';

export type BirthOrdersSortKey = 'code' | 'status' | 'period' | 'females' | 'pending' | 'overdue' | 'alive' | 'losses';
export type BirthOrdersSort = TableSort<BirthOrdersSortKey>;

/** Calves born dead or dead at foot, and the gestations lost before calving. */
export const lossesOf = (order: BirthOrderSummary): number =>
	order.stillborn_head_count + order.born_died_head_count + order.external_loss_head_count + order.abortion_head_count;

export const BIRTH_ORDERS_COLUMNS: TableColumn<BirthOrdersSortKey>[] = [
	{ label: 'Orden', width: 160, sortKey: 'code', firstDirection: 'asc' },
	{ label: 'Lotes' },
	{ label: 'Estado', width: 162, sortKey: 'status', firstDirection: 'asc' },
	{ label: 'Período', width: 172, sortKey: 'period', firstDirection: 'asc' },
	{ label: 'Vientres', width: 86, sortKey: 'females', align: 'right' },
	{ label: 'Pendientes', width: 106, sortKey: 'pending', align: 'right' },
	{ label: 'Vencidos', width: 96, sortKey: 'overdue', align: 'right' },
	{ label: 'Vivas', width: 70, sortKey: 'alive', align: 'right' },
	{ label: 'Pérdidas', width: 92, sortKey: 'losses', align: 'right' },
	{ label: 'Próximo paso', width: 188 }
];

export const BIRTH_ORDERS_SORT_VALUES: Record<BirthOrdersSortKey, (order: BirthOrderSummary) => SortValue> = {
	code: (o) => o.code,
	status: (o) => o.status_label,
	period: (o) => o.period_start ?? o.period_end,
	females: (o) => o.head_count,
	pending: (o) => o.pending_head_count,
	overdue: (o) => o.overdue_head_count,
	alive: (o) => o.born_head_count,
	losses: lossesOf
};

const shortDay = (iso: string): string => {
	const [year, month, day] = iso.slice(0, 10).split('-');
	return `${day}/${month}/${year.slice(2)}`;
};

/** The calving window in the width of a column; a one-sided one says which side it has. */
export function shortPeriod(order: BirthOrderSummary): string {
	const { period_start: start, period_end: end } = order;

	if (start && end) return start.slice(0, 10) === end.slice(0, 10) ? shortDay(start) : `${shortDay(start)} → ${shortDay(end)}`;

	if (start) return `Desde ${shortDay(start)}`;

	return end ? `Hasta ${shortDay(end)}` : 'Sin período';
}

const sumOf = (orders: BirthOrderSummary[], value: (order: BirthOrderSummary) => number): number =>
	orders.reduce((sum, order) => sum + value(order), 0);

/** The figures over the table; the overdue calvings also filter it. */
export function birthOrdersKpis(orders: BirthOrderSummary[], onOverdue: () => void): SlimKpi[] {
	const open = orders.filter((order) => order.is_open);
	const overdue = sumOf(orders, (order) => order.overdue_head_count);
	const withOverdue = orders.filter((order) => order.overdue_head_count > 0).length;

	return [
		{ id: 'open', label: 'Órdenes abiertas', value: String(open.length), detail: `de ${orders.length}` },
		{ id: 'pending', label: 'Vientres por parir', value: String(sumOf(open, (order) => order.pending_head_count)), detail: 'en órdenes abiertas' },
		{ id: 'alive', label: 'Crías vivas', value: String(sumOf(orders, (order) => order.born_head_count)) },
		{ id: 'losses', label: 'Pérdidas', value: String(sumOf(orders, lossesOf)) },
		{
			id: 'overdue',
			label: 'Partos vencidos',
			value: String(overdue),
			detail: overdue > 0 ? `en ${withOverdue} ${withOverdue === 1 ? 'orden' : 'órdenes'}` : undefined,
			attention: overdue > 0,
			onClick: overdue > 0 ? onOverdue : undefined
		}
	];
}
