import { describe, expect, it } from 'vitest';
import type { DiagnosisFemale } from '../entities/Diagnosis';
import { EMPTY_ENTRY } from './diagnosisEntry';
import { rowsOfRound, summarizeRound } from './tactoRound';

const female = (id: number, extra: Partial<DiagnosisFemale> = {}) =>
	({
		female_caravan_id: id,
		reproductive_status: 'UNCHECKED',
		exposed_until: null,
		diagnosed_at: null,
		...extra
	}) as DiagnosisFemale;
const EMPTY_ONE = { ...EMPTY_ENTRY, result: 'EMPTY' as const };

describe('closing the order', () => {
	const females = [female(1), female(2, { reproductive_status: 'PREGNANT' }), female(3)];

	it('requires a result for every pending female', () => {
		expect(() => rowsOfRound('close', females, { 1: EMPTY_ONE }, '2026-11-20')).toThrow('Faltan 1 vientre(s)');
	});

	it('does not ask an empty with the bulls to leave, and leaves out the ones already diagnosed', () => {
		const rows = rowsOfRound('close', females, { 1: EMPTY_ONE, 3: EMPTY_ONE }, '2026-11-20');

		expect(Object.keys(rows)).toEqual(['1', '3']);
	});

	it('is not dated before the last tacto; a round may be', () => {
		const scanned = [female(1), female(2, { reproductive_status: 'PREGNANT', diagnosed_at: '2026-11-25' })];
		const stated = { 1: { ...EMPTY_ENTRY, result: 'PREGNANT' as const } };

		expect(() => rowsOfRound('close', scanned, stated, '2026-11-20')).toThrow('último tacto');
		expect(Object.keys(rowsOfRound('round', scanned, stated, '2026-11-20'))).toEqual(['1']);
	});

	it('counts what is stated and what is missing', () => {
		expect(summarizeRound(females, { 1: EMPTY_ONE }, '2026-11-20')).toEqual({
			pendingIds: [1, 3],
			statedIds: [1],
			counts: { pregnant: 0, empty: 1, notDiagnosed: 0 },
			missingToClose: 1
		});
	});
});
