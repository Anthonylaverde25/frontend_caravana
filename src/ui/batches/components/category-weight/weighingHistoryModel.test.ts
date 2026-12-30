import { expect, it } from 'vitest';
import type { WeightRecord } from '../BatchWeightChart';
import { buildWeighingHistory } from './weighingHistoryModel';

const record = (id: number, type: string, caravans_count: number | null): WeightRecord =>
	({ id, type, caravans_count, weighing_date: '2026-12-29', weight: null }) as WeightRecord;
const notes = (records: WeightRecord[]) =>
	buildWeighingHistory([], [], records)
		.map((row) => row.note)
		.sort();

it('tells how many heads each movement brought or took, and nothing when none', () => {
	expect(
		notes([
			record(1, 'CONTROL', 5),
			record(2, 'MOVEMENT_OUT', 2),
			record(3, 'MOVEMENT_IN', 3),
			record(4, 'MOVEMENT_IN', 3)
		])
	).toEqual(['Entró 1 cabeza', 'Salieron 3 cabezas']);
	expect(notes([record(1, 'MOVEMENT_IN', null)])).toEqual(['Entraron animales']);
});
