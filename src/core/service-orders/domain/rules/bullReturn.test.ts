import { describe, expect, it } from 'vitest';
import { type BullHome, bullDestination, bullsApart, destinationPerBull, sharedHome } from './bullReturn';

const TORADA = 480;
const OTHER = 7;
const bull = (identification: string, batchId: number | null = TORADA): BullHome => ({
	bullId: Number(identification.slice(-2)),
	identification,
	batchId,
	batchName: batchId === null ? null : batchId === TORADA ? 'Torada' : 'Toros de campo'
});
const together = [bull('T-04'), bull('T-05')];
const apart = [bull('T-04'), bull('T-05', OTHER)];

describe('the batch the bulls came from', () => {
	it('is known only when it is the same for all and still takes them', () => {
		expect(sharedHome(together, [TORADA, OTHER])).toBe(TORADA);
		expect(sharedHome(together, [OTHER])).toBeNull();
		expect(sharedHome(apart, [TORADA, OTHER])).toBeNull();
		expect(sharedHome([bull('T-04'), bull('T-05', null)], [TORADA])).toBeNull();
		expect(sharedHome([], [TORADA])).toBeNull();
	});

	it('is proposed when they leave now, and gives way to what the user chose', () => {
		expect(bullDestination('MOVE_NOW', null, TORADA)).toBe(TORADA);
		expect(bullDestination('MOVE_NOW', OTHER, TORADA)).toBe(OTHER);
		expect(bullDestination(null, null, TORADA)).toBeNull();
	});

	it('is never where a scheduled transfer goes: they are already counted there', () => {
		expect(bullDestination('SCHEDULE', null, TORADA)).toBeNull();
		expect(bullDestination('SCHEDULE', TORADA, TORADA)).toBeNull();
		expect(bullDestination('SCHEDULE', OTHER, TORADA)).toBe(OTHER);
	});

	it("is each one's own when they came from different batches and leave now", () => {
		const offered = [TORADA, OTHER];

		expect(destinationPerBull('MOVE_NOW', apart, offered)).toEqual({ 4: TORADA, 5: OTHER });
		expect(destinationPerBull('MOVE_NOW', apart, offered, { 5: TORADA })).toEqual({ 4: TORADA, 5: TORADA });
		expect(destinationPerBull('MOVE_NOW', apart, [TORADA])).toEqual({ 4: TORADA, 5: null });
		expect(destinationPerBull('MOVE_NOW', together, offered)).toBeUndefined();
		expect(destinationPerBull('SCHEDULE', apart, offered)).toBeUndefined();
	});

	it('tells the bulls of different batches, whose transfer cannot be scheduled together', () => {
		expect(bullsApart(together)).toBe(false);
		expect(bullsApart(apart)).toBe(true);
		expect(bullsApart([bull('T-04'), bull('T-05', null)])).toBe(false);
	});
});
