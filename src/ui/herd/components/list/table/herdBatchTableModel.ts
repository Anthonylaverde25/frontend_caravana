import type { Batch } from '@/core/batches/domain/entities/Batch';
import { daysSince } from '@/core/paddocks/domain/rules/paddockRules';
import type { TableColumn } from '@/components/data-table/SortableHeadRow';
import type { SortValue, TableSort } from '@/components/data-table/tableSort';
import { bullsOnServiceLabel, formatKg, hasMixedWeights } from '../../../utils/herdFormat';

export type HerdSortKey = 'name' | 'activity' | 'heads' | 'weight' | 'paddock' | 'days';
export type HerdSort = TableSort<HerdSortKey>;

export const HERD_COLUMNS: TableColumn<HerdSortKey>[] = [
	{ label: 'Lote', sortKey: 'name', firstDirection: 'asc' },
	{ label: 'Actividad', width: 112, sortKey: 'activity', firstDirection: 'asc' },
	{ label: 'Cabezas', width: 98, sortKey: 'heads', align: 'right' },
	{ label: 'Peso promedio', width: 136, sortKey: 'weight', align: 'right' },
	{ label: 'Potrero', width: 176, sortKey: 'paddock', firstDirection: 'asc' },
	{ label: 'Días', width: 78, sortKey: 'days', align: 'right' },
	{ label: 'Servicio', width: 146 },
	{ label: 'Avisos', width: 168 },
	{ label: '', id: 'actions', width: 112 }
];

export const daysInPaddock = (batch: Batch): number | null =>
	batch.current_paddock ? daysSince(batch.current_paddock.since) : null;

export const HERD_SORT_VALUES: Record<HerdSortKey, (batch: Batch) => SortValue> = {
	name: (b) => b.name,
	activity: (b) => b.activity_name ?? null,
	heads: (b) => b.head_count,
	// The average of several categories describes no animal: it does not compete with the others.
	weight: (b) => (hasMixedWeights(b) ? null : b.current_weight || null),
	paddock: (b) => b.current_paddock?.name ?? null,
	days: daysInPaddock
};

export interface WeightCell {
	text: string;
	hint?: string;
	muted: boolean;
}

export function weightCell(batch: Batch): WeightCell {
	if (hasMixedWeights(batch)) {
		return { text: `${batch.weighed_category_count} categorías`, hint: `${formatKg(batch.total_weight)} en total`, muted: false };
	}

	if (batch.current_weight) return { text: formatKg(batch.current_weight), muted: false };

	return { text: batch.head_count > 0 ? 'Sin pesar' : 'Sin animales', muted: true };
}

export interface BatchNotice {
	text: string;
	/** Work left to do on the batch, against something that is only good to know. */
	pending: boolean;
}

/** What the batch has to say beyond its figures, the work left to do first. */
export function batchNotices(batch: Batch): BatchNotice[] {
	const inTransit = batch.incoming_entry_orders.reduce(
		(total, order) => total + (order.single_destination ? order.in_transit_count : 0),
		0
	);
	const pendingTag = batch.pending_identification_count;

	return [
		...(pendingTag > 0 ? [{ text: `${pendingTag} por identificar`, pending: true }] : []),
		...(batch.untagged_calf_count > 0 ? [{ text: `${batch.untagged_calf_count} sin caravana`, pending: true }] : []),
		...(inTransit > 0 ? [{ text: `${inTransit} en tránsito`, pending: false }] : []),
		...(batch.bulls_on_service_count > 0
			? [{ text: bullsOnServiceLabel(batch.bulls_on_service_count), pending: false }]
			: []),
		...(!batch.is_active ? [{ text: 'Inactivo', pending: false }] : [])
	];
}
