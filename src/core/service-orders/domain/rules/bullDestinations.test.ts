import { describe, expect, it } from 'vitest';
import type { BatchType } from '@/core/batch-types/domain/entities/BatchType';
import { bullDestinations } from './bullDestinations';

const BULL = 7;
const YOUNG_BULL = 6;
const CALF = 1;

const types = [
	{ id: 1, name: 'Operativo', accepted_categories: [] },
	{
		id: 2,
		name: 'Ternero en Recría',
		accepted_categories: [{ category_id: CALF, subcategory_id: null }]
	},
	{
		id: 3,
		name: 'Toritos de Reposición',
		accepted_categories: [{ category_id: YOUNG_BULL, subcategory_id: null }]
	}
] as unknown as BatchType[];

const batches = [
	{ id: 10, name: 'Vientres', batch_type_id: 1 },
	{ id: 11, name: 'Terneras', batch_type_id: 2 },
	{ id: 12, name: 'Toritos', batch_type_id: 3 },
	{ id: 13, name: 'Torada', batch_type_id: 1 }
];

const animal = (id: number, batch_id: number, category_id: number | null, sex = 'M') => ({
	id,
	batch_id,
	category_id,
	subcategory_id: null,
	sex
});

const names = (bullIds: number[], caravans: ReturnType<typeof animal>[]) =>
	bullDestinations(batches, types, caravans, bullIds).map((batch) => batch.name);

describe('where the bulls go when they leave a service', () => {
	it('leaves out the batches that do not receive bulls, and puts first the ones that hold them', () => {
		const found = bullDestinations(batches, types, [animal(1, 13, BULL), animal(2, 10, 3, 'H')], [1]);

		expect(found).toEqual([
			{ id: 13, name: 'Torada', hasBulls: true },
			{ id: 10, name: 'Vientres', hasBulls: false }
		]);
	});

	it('always offers his own batch, whatever its type', () => {
		expect(names([1], [animal(1, 11, BULL)])).toEqual(['Terneras', 'Vientres', 'Torada']);
	});

	it('keeps the reserve batch, where an animal is set apart', () => {
		const reserve = { id: 14, name: 'Apartados', batch_type_id: 4 };
		const withReserve = [
			...types,
			{ id: 4, is_selectable: false, accepted_categories: [] } as unknown as BatchType
		];

		expect(bullDestinations([reserve], withReserve, [animal(1, 13, BULL)], [1])).toHaveLength(1);
	});

	it('offers a young bull the batches of his category', () => {
		expect(names([1], [animal(1, 13, YOUNG_BULL)])).toContain('Toritos');
	});

	it('for several bulls, only the batches that take all of them', () => {
		const caravans = [animal(1, 13, BULL), animal(2, 13, YOUNG_BULL)];

		expect(names([1, 2], caravans)).not.toContain('Toritos');
		expect(names([2], caravans)).toContain('Toritos');
	});

	it('hides nothing while the animals are still loading', () => {
		expect(names([1], [])).toHaveLength(4);
	});
});
