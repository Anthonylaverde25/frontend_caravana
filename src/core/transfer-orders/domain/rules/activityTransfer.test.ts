import { describe, expect, it } from 'vitest';
import {
	type ActivityTransfer,
	type TransferredAnimal,
	changedCategory,
	movementsOf,
	ordersToIssue
} from './activityTransfer';

const animal = (caravanId: number, activityId: number, extra: Partial<TransferredAnimal> = {}): TransferredAnimal => ({
	caravanId,
	categoryId: 1,
	subcategoryId: null,
	target: null,
	destination: { batchId: activityId * 10, activityId },
	...extra
});
const transfer = (...animals: TransferredAnimal[]): ActivityTransfer => ({
	sourceBatchId: 5,
	activities: [1, 2].map((activityId) => ({
		activityId,
		batches: [{ batchId: activityId * 10, batchName: `Lote ${activityId}` }]
	})),
	animals
});
const facts = { movementDate: '2026-12-26', employeeId: null };

describe('changedCategory', () => {
	it.each([
		['none was chosen', null, null],
		['it is the one it has', { categoryId: 1, subcategoryId: null }, null],
		['only the subcategory changes', { categoryId: 1, subcategoryId: 4 }, { categoryId: 1, subcategoryId: 4 }]
	])('when %s', (_when, target, expected) => {
		expect(changedCategory(animal(1, 1, { target }))).toEqual(expected);
	});
});

it('makes one movement per activity, each with its own animals', () => {
	const movements = movementsOf(transfer(animal(1, 1), animal(2, 2), animal(3, 1)), facts);

	expect(movements.map((m) => [m.destination_activity_id, m.animals.map((a) => a.caravan_id)])).toEqual([
		[1, [1, 3]],
		[2, [2]]
	]);
});

it('names who did it only when it was not an employee', () => {
	const said = { ...facts, responsable: ' Juan ', observations: '' };

	expect(movementsOf(transfer(), said)[0]).toMatchObject({ responsable: 'Juan', observations: null });
	expect(movementsOf(transfer(), { ...said, employeeId: 7 })[0]).toMatchObject({ responsable: null, employee_id: 7 });
	expect(movementsOf(transfer(), facts)[0]).not.toHaveProperty('responsable');
});

it('says that an order changes the category only when it does', () => {
	const changing = transfer(animal(1, 1, { target: { categoryId: 2, subcategoryId: null } }), animal(2, 2));

	expect(ordersToIssue(changing, facts, false).map((order) => order.category_mode)).toEqual(['DECLARED', undefined]);
	expect(ordersToIssue(changing, facts, true).map((order) => order.category_mode)).toEqual(['AT_CHUTE', 'AT_CHUTE']);
	expect(ordersToIssue(changing, facts, true)[0].animals[0]).not.toHaveProperty('target_category_id');
});
