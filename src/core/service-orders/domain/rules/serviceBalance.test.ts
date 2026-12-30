import { describe, expect, it } from 'vitest';
import { type BalancedOrder, exposedBatchNames, serviceBalance } from './serviceBalance';

const female = (from: string | null, until: string | null, batch = 5) => ({
	exposed_from: from,
	exposed_until: until,
	exposed_batch_id: batch
});
const order = (status: string, extra: Partial<BalancedOrder> = {}): BalancedOrder => ({
	status,
	female_caravan_ids: [1, 2, 3],
	male_caravan_ids: [9],
	male_details: [{ status: 'COMPLETED' }],
	female_exposures: [female('2026-03-01', '2026-05-04'), female('2026-03-01', '2026-05-04'), female('2026-03-01', null)],
	...extra
});

describe('serviceBalance', () => {
	it('counts the ones together today while the service runs', () => {
		const running = order('APPROVED', { male_details: [{ status: 'ACTIVE' }, { status: 'REPLACED' }] });

		expect(serviceBalance(running)).toEqual({ females: 1, bulls: 1 });
		// Its bulls all left and it waits for the replacement.
		expect(serviceBalance(order('APPROVED', { male_details: [{ status: 'RETIRED_INJURED' }] })).bulls).toBe(0);
	});

	it('counts everybody who was in it once it ended', () => {
		for (const status of ['BULLS_WITHDRAWN', 'SERVICE_ENDED', 'SUCCESS', 'CANCELLED']) {
			expect(serviceBalance(order(status))).toEqual({ females: 3, bulls: 1 });
		}
		const replaced = [{ status: 'COMPLETED' }, { status: 'REPLACED' }];
		expect(serviceBalance(order('SUCCESS', { male_details: replaced })).bulls).toBe(1);
		const registered = order('SUCCESS', { kind: 'REGISTERED', all_male_caravan_ids: [9, 10], male_details: replaced });
		expect(serviceBalance(registered).bulls).toBe(2);
		// All of them were taken out: they served all the same.
		expect(serviceBalance(order('SUCCESS', { male_details: [{ status: 'RETIRED_INJURED' }] })).bulls).toBe(1);
	});

	it('counts the ones it was for when nobody was exposed', () => {
		const waiting = [female(null, null), female(null, null)];

		expect(serviceBalance(order('PLANNED', { female_exposures: waiting, male_details: [{ status: 'ACTIVE' }] }))).toEqual({
			females: 3,
			bulls: 1
		});
		expect(serviceBalance(order('CANCELLED', { female_exposures: waiting })).females).toBe(3);
		// The only bull of a plan was sold: it has none.
		expect(serviceBalance(order('PLANNED', { female_exposures: waiting, male_details: [{ status: 'SOLD' }] })).bulls).toBe(0);
		expect(serviceBalance(null)).toEqual({ females: 0, bulls: 0 });
	});
});

it('exposedBatchNames tells each batch once', () => {
	const voided = order('CANCELLED', {
		female_exposures: [female('a', null, 4), female('a', null, 5), female('a', null, 4), female('a', null, 99)]
	});
	const batches = [
		{ id: 5, name: 'Vaquillonas' },
		{ id: 4, name: 'Vientres' }
	];

	expect(exposedBatchNames(voided, batches)).toBe('Vientres + Vaquillonas');
	expect(exposedBatchNames(null, batches)).toBe('');
});
