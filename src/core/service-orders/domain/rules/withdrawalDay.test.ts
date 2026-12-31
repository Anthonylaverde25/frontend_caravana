import { describe, expect, it } from 'vitest';
import { todayLocal } from './orderSheetDates';
import { firstWithdrawalDay, withdrawalDayProblem } from './withdrawalDay';

const order = {
	batches: [
		{ batch_id: 1, batch_name: 'Vaquillonas 1' },
		{ batch_id: 2, batch_name: 'Vaquillonas 2' }
	],
	female_exposures: [
		{ exposed_from: '2026-10-01', exposed_until: null, exposed_batch_id: 1 },
		{ exposed_from: '2026-12-30', exposed_until: null, exposed_batch_id: 2 }
	],
	male_details: [{ male_caravan_id: 7, identification: 'RH-T-07', status: 'ACTIVE', joined_at: '2026-10-01' }]
};

describe('the day the bulls leave the service', () => {
	it('is not before the last batch entered, and says which one', () => {
		const problem = withdrawalDayProblem(order, '2026-11-30');
		expect(problem).toContain('hembras de Vaquillonas 2 (30/12/2026)');
		expect(problem).not.toContain('Vaquillonas 1');
		expect(firstWithdrawalDay(order)).toBe('2026-12-30');
	});

	it('can be the same day the batch entered', () => {
		expect(withdrawalDayProblem(order, '2026-12-30')).toBeNull();
	});

	it('is never in the future', () => {
		expect(withdrawalDayProblem(order, '2999-01-01')).toContain('es futura');
		expect(withdrawalDayProblem(order, todayLocal())).toBeNull();
	});

	it('leaves out whoever is no longer in the service', () => {
		const left = {
			...order,
			female_exposures: [order.female_exposures[0], { ...order.female_exposures[1], exposed_until: '2026-12-31' }],
			male_details: [...order.male_details, { male_caravan_id: 8, status: 'REPLACED', joined_at: '2026-12-20' }]
		};
		expect(withdrawalDayProblem(left, '2026-11-30')).toBeNull();
	});

	it('counts a bull that joined later', () => {
		const joined = { ...order, female_exposures: [], male_details: [{ ...order.male_details[0], joined_at: '2026-12-10' }] };
		expect(withdrawalDayProblem(joined, '2026-12-01')).toContain('el toro RH-T-07 (10/12/2026)');
	});

	it('has nothing to say without an order or a day', () => {
		expect(withdrawalDayProblem(null, '2026-12-01')).toBeNull();
		expect(withdrawalDayProblem(order, '')).toBeNull();
		expect(firstWithdrawalDay({})).toBeNull();
	});
});
