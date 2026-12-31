import type { DiagnosisFemale } from '../entities/Diagnosis';
import { type DiagnosisEntryState, type EntryResult, entryOf } from './diagnosisEntry';

/** A verdict already given on that tacto day that is being changed: it needs a reason. */
export interface TactoCorrection {
	femaleId: number;
	identification: string;
	from: 'PREGNANT' | 'EMPTY';
	to: 'PREGNANT' | 'EMPTY';
}

/** Mirrors the backend: only pregnant against empty, and only on the day of that same round. */
export function correctionOf(female: DiagnosisFemale, result: EntryResult, roundDate: string): TactoCorrection | null {
	const { reproductive_status: from } = female;

	if (result !== 'PREGNANT' && result !== 'EMPTY') return null;

	if ((from !== 'PREGNANT' && from !== 'EMPTY') || from === result) return null;

	if (female.diagnosed_at?.slice(0, 10) !== roundDate) return null;

	return { femaleId: female.female_caravan_id, identification: female.identification, from, to: result };
}

export function correctionsOf(
	females: DiagnosisFemale[],
	entries: DiagnosisEntryState,
	roundDate: string
): TactoCorrection[] {
	return females.flatMap(
		(female) => correctionOf(female, entryOf(entries, female.female_caravan_id).result, roundDate) ?? []
	);
}

/** The same rows, with the reason on the ones that correct something. */
export function withCorrectionReason(
	entries: DiagnosisEntryState,
	corrections: TactoCorrection[],
	reason: string
): DiagnosisEntryState {
	return {
		...entries,
		...Object.fromEntries(
			corrections.map(({ femaleId }) => [
				femaleId,
				{ ...entryOf(entries, femaleId), correction_reason: reason.trim() }
			])
		)
	};
}
