import type { DiagnosisFemale } from '../entities/Diagnosis';
import { type DiagnosisEntryState, entryOf } from './diagnosisEntry';

/**
 * The day of the latest tacto recorded in the order: the first one it can be closed on. A female
 * whose result is stated again now counts on her new day, so her old one is left out.
 */
export function lastTactoDate(females: DiagnosisFemale[], entries: DiagnosisEntryState = {}): string | null {
	return females
		.filter((female) => entryOf(entries, female.female_caravan_id).result === 'UNCHECKED')
		.map((female) => female.diagnosed_at?.slice(0, 10) ?? null)
		.reduce((last, day) => (day !== null && (last === null || day > last) ? day : last), null);
}

/** Why the order cannot be closed on that day, or null. The server holds the same rule. */
export function closingDayProblem(closingDate: string, lastTacto: string | null, bullsInBatch = false): string | null {
	if (lastTacto === null || closingDate >= lastTacto) return null;

	const day = lastTacto.split('-').reverse().join('/');
	const problem = `La fecha de cierre no puede ser anterior al último tacto de la orden (${day}).`;

	return bullsInBatch
		? `${problem} Si los toros salieron antes, registrá su retiro con esa fecha y después cerrá la orden.`
		: problem;
}
