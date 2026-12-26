/* Characterization of which pregnant females an order may take, by batch. */
import { beforeEach, expect, it, vi } from 'vitest';

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('react-router', () => ({ useNavigate: () => vi.fn() }));
vi.mock('@mui/material', () => ({ Alert: 'Alert', Link: 'Link' }));

import { render, unmount } from '@/utils/testing/hookHarness';
import { usePregnantFemalesByBatch } from './usePregnantFemalesByBatch';

const cow = (id: number, batch: [number, string] | null, due: string | null, change: object = {}) =>
	({
		id,
		identification: `V-${id}`,
		category: 'Vaca',
		sex: 'H',
		batch_id: batch?.[0] ?? null,
		batch_name: batch?.[1] ?? null,
		active_gestation: {
			estimated_due_date: due,
			gestation_stage: null,
			sires: [],
			calving_overdue_reported_at: null
		},
		...change
	}) as never;
const zonda: [number, string] = [1, 'Zonda'];
const alfa: [number, string] = [2, 'Alfa'];
const caravans = [
	cow(9, null, null),
	cow(1, zonda, null),
	cow(2, zonda, '2027-02-01'),
	cow(3, zonda, '2027-01-01'),
	cow(4, zonda, '2027-01-01', { sex: 'M' }),
	cow(5, zonda, null, { active_gestation: null }),
	cow(6, alfa, '2027-01-01'),
	cow(7, alfa, '2027-01-01'),
	cow(8, alfa, '2027-01-01')
];
const committed = new Map([
	[2, 'PA-1'],
	[6, 'PA-1'],
	[7, 'PA-1']
]);
const held = new Map([
	[8, { orderId: 30, code: 'OS-30' }],
	[7, { orderId: 30, code: 'OS-30' }]
]);
const group = (keep: number[]) =>
	render(() => usePregnantFemalesByBatch(caravans, committed, keep, held)).map(({ females, ...rest }) => ({
		...rest,
		females: females.map((f) => f.caravanId)
	}));

beforeEach(unmount);

it('offers the free ones, and counts the ones another order holds', () => {
	expect(group([])).toEqual([
		{
			key: 'b2',
			batchId: 2,
			name: 'Alfa',
			females: [],
			committed: [{ code: 'PA-1', count: 1 }],
			heldByService: [{ orderId: 30, code: 'OS-30', count: 2 }]
		},
		{
			key: 'b1',
			batchId: 1,
			name: 'Zonda',
			females: [3, 1],
			committed: [{ code: 'PA-1', count: 1 }],
			heldByService: []
		},
		{ key: 'none', batchId: null, name: 'Sin lote', females: [9], committed: [], heldByService: [] }
	]);
});

it('keeps the ones of the draft being edited', () => {
	expect(group([2, 7]).map((g) => g.females)).toEqual([[7], [3, 2, 1], [9]]);
});
