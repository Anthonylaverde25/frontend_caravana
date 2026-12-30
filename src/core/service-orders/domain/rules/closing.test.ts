import { describe, expect, it } from 'vitest';
import type { DiagnosisFemale } from '../entities/Diagnosis';
import { type ClosingDecisions, decisionsProblem, projectClosing } from './closing';
import { EMPTY_ENTRY } from './diagnosisEntry';

const DAY = '2026-11-20';
const BATCH = 5;

const female = (id: number, status: DiagnosisFemale['reproductive_status'], extra: Partial<DiagnosisFemale> = {}) =>
	({
		female_caravan_id: id,
		reproductive_status: status,
		exposed_until: '2026-10-01',
		diagnosed_at: '2026-11-01',
		current_batch_id: BATCH,
		current_batch_name: 'Vientres',
		entry_kind: 'PLANNED',
		other_order: null,
		...extra
	}) as DiagnosisFemale;

const project = (females: DiagnosisFemale[], entries = {}, pregnantBefore: number[] = []) =>
	projectClosing(females, entries, DAY, [BATCH], pregnantBefore);

describe('the figures an order closes with', () => {
	it('rates the pregnant over pregnant and empty only', () => {
		const result = project([
			female(1, 'PREGNANT'),
			female(2, 'PREGNANT'),
			female(3, 'EMPTY'),
			female(4, 'NOT_DIAGNOSED'),
			female(5, 'EXITED')
		]);

		expect(result).toMatchObject({ pregnant: 2, empty: 1, notDiagnosed: 1, exited: 1, rate: 66.67 });
	});

	it('has no rate without pregnant nor empty', () => {
		expect(project([female(1, 'NOT_DIAGNOSED')]).rate).toBeNull();
	});

	it('counts the verdicts loaded now', () => {
		const result = project([female(1, 'UNCHECKED'), female(2, 'UNCHECKED')], {
			1: { ...EMPTY_ENTRY, result: 'PREGNANT' }
		});

		expect(result).toMatchObject({ pregnant: 1, stillPending: 1, statedThisRound: 1 });
	});

	it('leaves out the ones pregnant before this service', () => {
		const result = project([female(1, 'PREGNANT'), female(2, 'PREGNANT')], {}, [1]);

		expect(result).toMatchObject({ pregnant: 1, inOtherOrder: 1, rate: 100 });
	});

	it('tells the unplanned apart, unless the whole order is', () => {
		const unplanned = female(2, 'EMPTY', { entry_kind: 'UNPLANNED' });
		const mixed = project([female(1, 'PREGNANT'), unplanned]);

		expect(mixed).toMatchObject({ rate: 100, unplanned: { total: 1, pregnant: 0, empty: 1 } });
		expect(project([unplanned])).toMatchObject({ rate: 0, empty: 1, unplanned: null });
	});

	it('groups by batch the empties that stay, without the ones that leave now', () => {
		const result = project(
			[female(1, 'EMPTY'), female(2, 'UNCHECKED'), female(3, 'EMPTY', { current_batch_id: 8 })],
			{
				2: { ...EMPTY_ENTRY, result: 'EMPTY', empty_destination_batch_id: 40 }
			}
		);

		expect(result.empty).toBe(3);
		expect(result.emptiesByBatch).toEqual([{ batchId: BATCH, batchName: 'Vientres', femaleIds: [1] }]);
	});
});

describe('the decision on the bulls', () => {
	const undecided: ClosingDecisions = {
		closingDate: DAY,
		observations: '',
		emptiesTargets: {},
		bullAction: null,
		bullDestinationBatchId: null,
		scheduledMovementDate: DAY,
		remainingAction: null,
		remainingTargetBatchId: null,
		completedByEmployeeId: null
	};
	const withEmpty = project([female(1, 'EMPTY')]);
	const allPregnant = project([female(1, 'PREGNANT')]);

	it('is asked only while they are in the batch', () => {
		expect(decisionsProblem(undecided, false, withEmpty)).toBeNull();
		expect(decisionsProblem(undecided, true, withEmpty)).toBe('Indicá qué pasa con los toros.');
	});

	it('asks for the non-pregnant only when the bulls stay with them', () => {
		const stay: ClosingDecisions = { ...undecided, bullAction: 'STAY' };
		const leave: ClosingDecisions = { ...undecided, bullAction: 'MOVE_NOW', bullDestinationBatchId: 50 };

		expect(decisionsProblem(stay, true, withEmpty)).toContain('vientres no preñados');
		expect(decisionsProblem(stay, true, allPregnant)).toBeNull();
		expect(decisionsProblem(leave, true, withEmpty)).toBeNull();
	});

	it('wants a destination for each bull when they came from different batches', () => {
		const leave: ClosingDecisions = { ...undecided, bullAction: 'MOVE_NOW', bullDestinations: { 4: 50, 5: null } };
		const later: ClosingDecisions = { ...undecided, bullAction: 'SCHEDULE', bullDestinationBatchId: 50 };

		expect(decisionsProblem(leave, true, allPregnant, true)).toBe('Elegí el lote de destino de cada toro.');
		expect(decisionsProblem({ ...leave, bullDestinations: { 4: 50, 5: 51 } }, true, allPregnant, true)).toBeNull();
		expect(decisionsProblem(later, true, allPregnant, true)).toContain('lotes distintos');
	});
});
