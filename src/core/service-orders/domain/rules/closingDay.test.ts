import { describe, expect, it } from 'vitest';
import type { DiagnosisFemale } from '../entities/Diagnosis';
import { closingDayProblem, lastTactoDate } from './closingDay';
import { EMPTY_ENTRY } from './diagnosisEntry';

const female = (id: number, diagnosed_at: string | null) =>
	({ female_caravan_id: id, diagnosed_at }) as DiagnosisFemale;

describe('the first day an order can be closed on', () => {
	const females = [female(1, '2026-12-12'), female(2, '2026-12-15'), female(3, null)];

	it('is the one of its latest tacto', () => {
		expect(lastTactoDate(females)).toBe('2026-12-15');
		expect(lastTactoDate([female(3, null)])).toBeNull();
	});

	it('leaves out a result that is stated again now', () => {
		expect(lastTactoDate(females, { 2: { ...EMPTY_ENTRY, result: 'PREGNANT' } })).toBe('2026-12-12');
	});

	it('refuses an earlier day and takes that one or a later one', () => {
		expect(closingDayProblem('2026-12-10', '2026-12-15')).toContain('último tacto de la orden (15/12/2026)');
		expect(closingDayProblem('2026-12-15', '2026-12-15')).toBeNull();
		expect(closingDayProblem('2026-12-20', '2026-12-15')).toBeNull();
		expect(closingDayProblem('2026-12-10', null)).toBeNull();
	});

	it('points to the withdrawal while the bulls are in the batch', () => {
		expect(closingDayProblem('2026-12-10', '2026-12-15', true)).toContain('registrá su retiro');
	});
});
