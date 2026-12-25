import type { SlimKpi } from '@/components/data-table/SlimKpiStrip';
import type { TableColumn } from '@/components/data-table/SortableHeadRow';
import type { SortValue, TableSort } from '@/components/data-table/tableSort';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import type { WeaningOrderSummary } from '@/features/weaning-orders/types';
import { isWeaningCode } from '../birthsTypes';

export type AtFootSortKey = 'calf' | 'mother' | 'batch' | 'sex' | 'age' | 'weight' | 'order';
export type AtFootSort = TableSort<AtFootSortKey>;
export type AtFootGrouping = 'none' | 'batch' | 'order';

export const batchNameOf = (record: BirthHistoryRecord): string =>
	record.calf_batch_name ?? record.mother_batch_name ?? 'Sin lote asignado';

/** Whole days since a date, today being 0. */
export const daysSince = (iso: string): number =>
	Math.floor((Date.now() - new Date(`${iso.slice(0, 10)}T00:00:00`).getTime()) / 86400000);

export const ageInDays = (record: BirthHistoryRecord): number | null =>
	record.birth_date ? daysSince(record.birth_date) : null;

/** Why a calf cannot be picked here, if it cannot. */
export function blockedReason(record: BirthHistoryRecord): string | undefined {
	if (!record.calf_is_tagged) return 'Sin caravana: se caravanea antes de destetarla.';

	if (record.open_order_code && !isWeaningCode(record.open_order_code)) {
		return `En la orden de transferencia ${record.open_order_code}: se mueve con esa orden.`;
	}

	return undefined;
}

export const AT_FOOT_COLUMNS: TableColumn<AtFootSortKey>[] = [
	{ label: 'Cría', width: 156, sortKey: 'calf', firstDirection: 'asc' },
	{ label: 'Madre', width: 128, sortKey: 'mother', firstDirection: 'asc' },
	{ label: 'Lote', sortKey: 'batch', firstDirection: 'asc' },
	{ label: 'Sexo', width: 90, sortKey: 'sex', firstDirection: 'asc' },
	{ label: 'Nacimiento', width: 112 },
	{ label: 'Edad (días)', width: 112, sortKey: 'age', align: 'right' },
	{ label: 'Último peso', width: 124, sortKey: 'weight', align: 'right' },
	{ label: 'Orden', width: 162, sortKey: 'order', firstDirection: 'asc' },
	{ label: 'Destete previsto', width: 146 }
];

export const AT_FOOT_SORT_VALUES: Record<AtFootSortKey, (record: BirthHistoryRecord) => SortValue> = {
	calf: (r) => r.calf_label,
	mother: (r) => r.mother_identification,
	batch: batchNameOf,
	sex: (r) => r.calf_sex,
	age: ageInDays,
	weight: (r) => r.calf_weight,
	order: (r) => r.open_order_code
};

export interface PlannedWeaning {
	text: string;
	/** The day went by and the calf is still nursing. */
	late: boolean;
}

export function plannedWeaning(order: WeaningOrderSummary | undefined): PlannedWeaning | null {
	if (!order?.weaning_date) return null;

	const days = daysSince(order.weaning_date);

	if (days === 0) return { text: 'Hoy', late: false };

	const count = `${Math.abs(days)} día${Math.abs(days) === 1 ? '' : 's'}`;
	return days > 0 ? { text: `Hace ${count}`, late: true } : { text: `En ${count}`, late: false };
}

const averageWeight = (records: BirthHistoryRecord[]): string => {
	const weights = records.map((r) => r.calf_weight).filter((weight): weight is number => weight != null);

	return weights.length > 0
		? `${Math.round(weights.reduce((sum, weight) => sum + weight, 0) / weights.length)} kg`
		: '—';
};

/** The figures over the table; the weight says how many calves it comes from. */
export function atFootKpis(records: BirthHistoryRecord[]): SlimKpi[] {
	const males = records.filter((r) => r.calf_sex === 'M');
	const females = records.filter((r) => r.calf_sex === 'H');
	const ordered = records.filter((r) => isWeaningCode(r.open_order_code));
	const orders = new Set(ordered.map((r) => r.open_order_code)).size;
	const untagged = records.filter((r) => !r.calf_is_tagged).length;
	const weighed = (group: BirthHistoryRecord[]) =>
		`pesados ${group.filter((r) => r.calf_weight != null).length} de ${group.length}`;

	return [
		{ id: 'total', label: 'Crías al pie', value: String(records.length), detail: `♂ ${males.length} · ♀ ${females.length}` },
		{ id: 'free', label: 'Sin orden', value: String(records.filter((r) => !r.open_order_code).length) },
		{
			id: 'ordered',
			label: 'En orden de destete',
			value: String(ordered.length),
			detail: `en ${orders} ${orders === 1 ? 'orden abierta' : 'órdenes abiertas'}`
		},
		{ id: 'untagged', label: 'Sin caravana', value: String(untagged), attention: untagged > 0 },
		{ id: 'male-weight', label: 'Peso promedio machos', value: averageWeight(males), detail: weighed(males) },
		{ id: 'female-weight', label: 'Peso promedio hembras', value: averageWeight(females), detail: weighed(females).replace('pesados', 'pesadas') }
	];
}
