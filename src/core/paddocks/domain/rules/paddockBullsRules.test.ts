import { describe, expect, it } from 'vitest';
import type { PaddockOccupancy, PaddockServingBull } from '../entities/PaddockOccupancy';
import { bullsInPaddockLabel } from './paddockBullsRules';

const order = (code: string, endedOn: string | null = null) => ({ orderId: 1, code, endedOn });
const label = (service: PaddockOccupancy['service'], bulls: string[] = []) =>
	bullsInPaddockLabel({ service, bullsServingHere: bulls.map((code) => ({ code }) as PaddockServingBull) });

describe('bullsInPaddockLabel', () => {
	it('says nothing of a paddock without bulls', () => {
		expect(label(null)).toBeNull();
	});

	it('names every order serving there, once', () => {
		expect(label({ ...order('SO-1'), together: [order('SO-2')] }, ['SO-1', 'SO-1'])).toBe('con toros (SO-1, SO-2)');
		expect(label(null, ['SO-3'])).toBe('con toros (SO-3)');
	});

	it('tells the ones left alone apart', () => {
		expect(label({ ...order('SO-1', '2026-12-29'), together: [] }, ['SO-1'])).toBe('con toros solos, sin servicio');
	});
});
