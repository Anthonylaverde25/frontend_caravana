import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import type { WeaningOrderSummary } from '@/features/weaning-orders/types';
import { TRANSFER_ORDER_STATUS_LABELS } from '@/features/transfer-orders/types';
import { destinationsOf } from '@/ui/weaning-orders/components/weaningOrderFormat';
import { isWeaningCode, type AtFootBatchGroup } from '../birthsTypes';
import type { AtFootGrouping } from './atFootTableModel';

export interface AtFootTableGroup {
	key: string;
	title: string;
	detail: string;
	records: BirthHistoryRecord[];
	/** Grouped by order: the weaning order, whose work goes in the band. */
	order?: WeaningOrderSummary;
	/** Grouped by batch: where the untagged calves get their tag. */
	untaggedBatch?: { id: number; name: string };
}

const countOf = (records: BirthHistoryRecord[]) => `${records.length} ${records.length === 1 ? 'cría' : 'crías'}`;

const recordsOf = (group: AtFootBatchGroup) => [...group.free, ...group.orders.flatMap((section) => section.records)];

function byBatch(groups: AtFootBatchGroup[]): AtFootTableGroup[] {
	return groups
		.map((group) => ({ group, records: recordsOf(group) }))
		.filter(({ records }) => records.length > 0)
		.map(({ group, records }) => {
			const untagged = records.filter((r) => !r.calf_is_tagged).length;
			const males = records.filter((r) => r.calf_sex === 'M').length;
			const females = records.filter((r) => r.calf_sex === 'H').length;

			return {
				key: group.key,
				title: group.batchName,
				detail: [countOf(records), `♂ ${males}`, `♀ ${females}`, untagged > 0 && `${untagged} sin caravana`].filter(Boolean).join(' · '),
				records,
				untaggedBatch: untagged > 0 && group.batchId !== null ? { id: group.batchId, name: group.batchName } : undefined
			};
		});
}

/** One band per open order, whatever batches its calves are in; the calves without order go last. */
function byOrder(records: BirthHistoryRecord[], orderByCode: Map<string, WeaningOrderSummary>): AtFootTableGroup[] {
	const byCode = new Map<string, BirthHistoryRecord[]>();
	records.forEach((record) => {
		const code = record.open_order_code ?? '';
		byCode.set(code, [...(byCode.get(code) ?? []), record]);
	});

	return [...byCode.entries()]
		.sort(([a], [b]) => Number(a === '') - Number(b === '') || a.localeCompare(b))
		.map(([code, calves]) => {
			const order = orderByCode.get(code);

			if (order) {
				const total = order.pending_head_count;
				const count = calves.length < total ? `${calves.length} de sus ${total} crías pendientes` : countOf(calves);
				const detail = [TRANSFER_ORDER_STATUS_LABELS[order.status], count, `destino ${destinationsOf(order)}`, order.weaning_type_label]
					.filter(Boolean)
					.join(' · ');
				return { key: code, title: code, detail, records: calves, order };
			}

			if (code === '') return { key: 'free', title: 'Sin orden', detail: countOf(calves), records: calves };

			const kind = isWeaningCode(code) ? 'Orden de destete' : 'Orden de transferencia';
			return { key: code, title: code, detail: `${kind} · ${countOf(calves)}`, records: calves };
		});
}

/** The calves the filters leave, in the groups the table shows; ungrouped, a single one without band. */
export function atFootTableGroups(
	groups: AtFootBatchGroup[],
	orderByCode: Map<string, WeaningOrderSummary>,
	grouping: AtFootGrouping
): AtFootTableGroup[] {
	if (grouping === 'batch') return byBatch(groups);

	const records = groups.flatMap(recordsOf);

	if (grouping === 'order') return byOrder(records, orderByCode);

	return [{ key: 'all', title: '', detail: '', records }];
}
