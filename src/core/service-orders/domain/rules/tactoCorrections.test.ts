import { describe, expect, it } from 'vitest';
import type { DiagnosisFemale } from '../entities/Diagnosis';
import { EMPTY_ENTRY, type EntryResult, toPayload } from './diagnosisEntry';
import { correctionsOf, withCorrectionReason } from './tactoCorrections';

const DAY = '2026-12-19';
const female = (id: number, status: string, day: string | null = DAY) =>
	({
		female_caravan_id: id,
		identification: `RH-${id}`,
		reproductive_status: status,
		diagnosed_at: day
	}) as DiagnosisFemale;
const said = (result: EntryResult) => ({ ...EMPTY_ENTRY, result });

describe('corrections of a tacto', () => {
	it('are the verdicts changed on that same day, pregnant against empty', () => {
		const females = [
			female(1, 'PREGNANT'),
			female(2, 'EMPTY'),
			female(3, 'PREGNANT'),
			female(4, 'PREGNANT', '2026-12-10'),
			female(5, 'UNCHECKED', null),
			female(6, 'NOT_DIAGNOSED'),
			female(7, 'PREGNANT')
		];
		const entries = {
			1: said('EMPTY'),
			2: said('PREGNANT'),
			3: said('PREGNANT'),
			4: said('EMPTY'),
			5: said('EMPTY'),
			6: said('PREGNANT')
		};

		expect(correctionsOf(females, entries, DAY)).toEqual([
			{ femaleId: 1, identification: 'RH-1', from: 'PREGNANT', to: 'EMPTY' },
			{ femaleId: 2, identification: 'RH-2', from: 'EMPTY', to: 'PREGNANT' }
		]);
	});

	it('send the reason only on their own rows', () => {
		const entries = { 1: said('EMPTY'), 5: said('PREGNANT') };
		const corrections = correctionsOf([female(1, 'PREGNANT'), female(5, 'UNCHECKED', null)], entries, DAY);
		const { diagnoses } = toPayload(withCorrectionReason(entries, corrections, ' Me equivoqué de fila '));

		expect(diagnoses.map((row) => row.correction_reason)).toEqual(['Me equivoqué de fila', undefined]);
	});
});
