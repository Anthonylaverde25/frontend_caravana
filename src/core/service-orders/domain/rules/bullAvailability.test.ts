import { describe, expect, it } from 'vitest';
import type { BullFreeFrom, BusyBull } from '../entities/ServiceBull';
import { busyBullProblem, busyBullsOn } from './bullAvailability';

const serving: BusyBull = { caravan_id: 1, identification: 'T-1', order_id: 10, order_code: 'SO-10' };
const alone: BusyBull = { caravan_id: 2, identification: 'T-2', order_id: 11, order_code: 'SO-11', left_alone: true };
const freeFrom: BullFreeFrom[] = [
	{ caravan_id: 2, identification: 'T-2', order_code: 'SO-11', day: '2026-11-20' },
	{ caravan_id: 3, identification: 'T-3', order_code: 'SO-12', day: '2026-11-12' },
	{ caravan_id: 4, identification: 'T-4', order_code: null, day: '2026-10-15' },
	{ caravan_id: 5, identification: 'T-5', order_code: 'SO-13', day: null }
];
const on = (day?: string) => busyBullsOn([serving, alone], freeFrom, day);

describe('the bulls no order can take on a day', () => {
	it('are only the ones serving today when no day is given', () => {
		expect([...on().keys()]).toEqual([1, 2]);
	});

	it('includes who was in another order or batch that day', () => {
		expect(busyBullProblem([3], on('2026-11-01'))).toBe(
			'El toro T-3 no puede entrar en esa fecha. Estuvo en SO-12 hasta el 12/11/2026. Puede entrar a otro servicio desde ese día.'
		);
		expect(busyBullProblem([4], on('2026-10-01'))).toContain('Cambió de lote el 15/10/2026');
	});

	it('takes him from the very day he left', () => {
		expect(busyBullProblem([3, 4], on('2026-11-12'))).toBeNull();
	});

	it('never takes one that did not leave his order', () => {
		expect(busyBullProblem([5], on('2099-01-01'))).toContain('Sigue en la orden SO-13');
	});

	it('takes the one left alone only from the day his service ended', () => {
		expect(busyBullProblem([2], on('2026-11-20'))).toBeNull();
		expect(busyBullProblem([2], on('2026-11-19'))).toContain('hasta el 20/11/2026');
	});

	it('still tells the one serving today', () => {
		expect(busyBullProblem([1], on('2026-12-31'))).toContain('Está sirviendo en SO-10');
	});
});
