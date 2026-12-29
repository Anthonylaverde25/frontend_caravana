import { describe, expect, it } from 'vitest';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import { markedBatchIds, paddockServiceGroups } from './paddockService';

const PADDOCK = 7;

const batch = (id: number, activity: string, type: string, extra: object = {}) =>
	({
		id,
		name: `Lote ${id}`,
		is_active: true,
		current_paddock: { id: PADDOCK },
		activity_code: activity,
		activity_name: activity,
		batch_type_code: type,
		canEnterService: () => ['CRIA', 'RECRIA'].includes(activity),
		hasUnclosedServiceOrder: () => false,
		...extra
	}) as unknown as Batch;

let nextId = 1;
const female = (batchId: number, category: string, subcategory: string | null = null, extra: object = {}) =>
	({
		id: nextId++,
		batch_id: batchId,
		sex: 'H',
		category_code: category,
		subcategory_code: subcategory,
		active_gestation: null,
		...extra
	}) as unknown as Caravan;

const marked = (batches: Batch[], animals: Caravan[], byHand: Record<number, boolean> = {}) =>
	markedBatchIds(paddockServiceGroups(PADDOCK, batches, animals), byHand);

describe('batches marked when the bulls are let out', () => {
	it('marks the ones of Cría and of Reposición, and leaves the ones for sale to the user', () => {
		const batches = [
			batch(1, 'CRIA', 'OPERATIONAL'),
			batch(2, 'RECRIA', 'GROWING_REPLACEMENT_FEMALES'),
			batch(3, 'RECRIA', 'GROWING_HEIFERS')
		];
		const animals = [
			female(1, 'VACA'),
			female(2, 'VAQUILLONA', 'REPOSICION'),
			female(3, 'VAQUILLONA', 'COMERCIALIZACION')
		];

		expect(marked(batches, animals)).toEqual([1, 2]);
	});

	it('knows a replacement batch of another type by its heifers, only when all of them are', () => {
		const batches = [batch(1, 'RECRIA', 'OPERATIONAL'), batch(2, 'RECRIA', 'GROWING_MIXED')];
		const animals = [
			female(1, 'VAQUILLONA', 'REPOSICION'),
			female(2, 'VAQUILLONA', 'REPOSICION'),
			female(2, 'VAQUILLONA')
		];

		expect(marked(batches, animals)).toEqual([1]);
	});

	it('never marks a batch that cannot enter', () => {
		const batches = [
			batch(1, 'INVERNADA', 'OPERATIONAL'),
			batch(2, 'CRIA', 'OPERATIONAL', { hasUnclosedServiceOrder: () => true }),
			batch(3, 'CRIA', 'OPERATIONAL')
		];
		const animals = [
			female(1, 'VAQUILLONA', 'REPOSICION'),
			female(2, 'VACA'),
			female(3, 'VACA', null, { active_gestation: { id: 1 } })
		];

		expect(marked(batches, animals)).toEqual([]);
	});

	it('keeps what the user marked or took off', () => {
		const batches = [batch(1, 'CRIA', 'OPERATIONAL'), batch(2, 'RECRIA', 'GROWING_HEIFERS')];
		const animals = [female(1, 'VACA'), female(2, 'VAQUILLONA', 'COMERCIALIZACION')];

		expect(marked(batches, animals, { 1: false, 2: true })).toEqual([2]);
	});
});
