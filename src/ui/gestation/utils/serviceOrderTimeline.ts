import type { ServiceOrderHistory, ServiceOrderServedBatch } from '@/features/gestation/hooks/useServiceOrders';

export type TimelineItem =
	| { kind: 'ENTRY'; key: string; entry: ServiceOrderHistory }
	| { kind: 'BATCH_JOINED'; key: string; day: string; batch: ServiceOrderServedBatch };

/**
 * The history of an order with the batches that joined it once running, each placed on its day. They
 * come from the batches the order serves: the stored history only keeps changes of its status.
 */
export function serviceOrderTimeline(
	history: ServiceOrderHistory[],
	batches: ServiceOrderServedBatch[] = []
): TimelineItem[] {
	const items: TimelineItem[] = history.map((entry) => ({ kind: 'ENTRY', key: `entry-${entry.id}`, entry }));
	const joined = batches
		.filter((batch) => batch.joined_after_start && batch.served_from !== null)
		.sort((a, b) => a.served_from!.localeCompare(b.served_from!));

	// What the start itself loaded (its changes of activity) carries the same minute and stays with it.
	const start = history[0]?.created_at.slice(0, 16);
	const isStart = (entry: ServiceOrderHistory) => entry.created_at.slice(0, 16) === start;

	joined.forEach((batch) => {
		const day = batch.served_from!.slice(0, 10);
		// Never before the order exists; on a shared day, before what was loaded then (the bulls withdrawn).
		const later = items.findIndex((item) =>
			item.kind === 'ENTRY' ? !isStart(item.entry) && item.entry.created_at.slice(0, 10) >= day : item.day > day
		);
		items.splice(later === -1 ? items.length : later, 0, {
			kind: 'BATCH_JOINED',
			key: `batch-${batch.batch_id}-${day}`,
			day,
			batch
		});
	});

	return items;
}

export function batchJoinedText(batch: ServiceOrderServedBatch): string {
	const name = batch.batch_name ?? `Lote #${batch.batch_id}`;

	return batch.entry_kind === 'UNPLANNED'
		? `${name} quedó con los toros, sin planificar`
		: `${name} entró al servicio`;
}
