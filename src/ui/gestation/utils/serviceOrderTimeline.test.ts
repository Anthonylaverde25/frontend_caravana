import { expect, it } from 'vitest';
import type { ServiceOrderHistory, ServiceOrderServedBatch } from '@/features/gestation/hooks/useServiceOrders';
import { batchJoinedText, serviceOrderTimeline } from './serviceOrderTimeline';

const entry = (id: number, day: string, time = '10:00:00') => ({ id, created_at: `${day} ${time}` }) as ServiceOrderHistory;
const batch = (batch_id: number, served_from: string, joined_after_start = true) =>
	({ batch_id, batch_name: `Lote ${batch_id}`, served_from, joined_after_start }) as ServiceOrderServedBatch;

it('places each batch that joined the running order on its day', () => {
	const items = serviceOrderTimeline(
		[entry(1, '2026-12-01'), entry(2, '2026-12-20')],
		[batch(9, '2026-12-22'), batch(8, '2026-12-10'), batch(7, '2026-12-01', false)]
	);

	expect(items.map((item) => item.key)).toEqual(['entry-1', 'batch-8-2026-12-10', 'entry-2', 'batch-9-2026-12-22']);
});

it('a batch that joined before the order was loaded still comes after its creation', () => {
	expect(serviceOrderTimeline([entry(1, '2026-12-30')], [batch(8, '2026-12-10')]).map((item) => item.key)).toEqual([
		'entry-1',
		'batch-8-2026-12-10'
	]);
});

it('tells the batch left with the bulls apart from the one that entered', () => {
	expect(batchJoinedText(batch(8, '2026-12-10'))).toBe('Lote 8 entró al servicio');
	expect(batchJoinedText({ ...batch(8, '2026-12-10'), entry_kind: 'UNPLANNED' })).toBe(
		'Lote 8 quedó con los toros, sin planificar'
	);
});

it('a batch that joined the day the bulls left is told before they leave', () => {
	const items = serviceOrderTimeline(
		[entry(1, '2026-12-30'), entry(2, '2026-12-30', '10:00:01'), entry(3, '2026-12-30', '10:12:00')],
		[batch(8, '2026-12-30')]
	);

	expect(items.map((item) => item.key)).toEqual(['entry-1', 'entry-2', 'batch-8-2026-12-30', 'entry-3']);
});
