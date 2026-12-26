import type { DiagnosisFemale } from '../entities/Diagnosis';
import { TactoIncompleteError } from '../errors/TactoErrors';
import { closingDayProblem, lastTactoDate } from './closingDay';
import { type DiagnosisEntryState, entryOf, entryProblem, isPendingOn, stillExposedOn } from './diagnosisEntry';

/**
 * "round": saved on its own, the order stays open. "close": the missing verdicts of "Cerrar
 * orden", where every pending female is required.
 */
export type TactoMode = 'round' | 'close';

export interface TactoRoundSummary {
	/** Females without a final verdict on the round day. */
	pendingIds: number[];
	/** Females with a result in this round. */
	statedIds: number[];
	counts: { pregnant: number; empty: number; notDiagnosed: number };
	/** Pending females without a result yet. */
	missingToClose: number;
}

export function summarizeRound(
	females: DiagnosisFemale[],
	entries: DiagnosisEntryState,
	roundDate: string
): TactoRoundSummary {
	const resultOf = (id: number) => entryOf(entries, id).result;
	const pendingIds = females
		.filter((female) => isPendingOn(female, roundDate))
		.map((female) => female.female_caravan_id);
	const statedIds = females.map((female) => female.female_caravan_id).filter((id) => resultOf(id) !== 'UNCHECKED');
	const countOf = (result: string) => statedIds.filter((id) => resultOf(id) === result).length;

	return {
		pendingIds,
		statedIds,
		counts: {
			pregnant: countOf('PREGNANT'),
			empty: countOf('EMPTY'),
			notDiagnosed: countOf('NOT_DIAGNOSED')
		},
		missingToClose: pendingIds.filter((id) => resultOf(id) === 'UNCHECKED').length
	};
}

/**
 * The rows a round sends: a female left "Sin tactar" is not one of them. Throws
 * `TactoIncompleteError` when something is missing.
 */
export function rowsOfRound(
	mode: TactoMode,
	females: DiagnosisFemale[],
	entries: DiagnosisEntryState,
	roundDate: string
): DiagnosisEntryState {
	const { pendingIds, statedIds, missingToClose } = summarizeRound(females, entries, roundDate);
	const closing = mode === 'close';
	const dayProblem = closing ? closingDayProblem(roundDate, lastTactoDate(females, entries)) : null;

	if (dayProblem !== null) throw new TactoIncompleteError(dayProblem, null);

	const ids = closing ? [...new Set([...pendingIds, ...statedIds])] : statedIds;

	if (!closing && ids.length === 0) {
		throw new TactoIncompleteError('Marcá el resultado de al menos un vientre.', null);
	}

	const byId = new Map(females.map((female) => [female.female_caravan_id, female]));
	const problems: Record<number, string> = {};

	ids.forEach((id) => {
		const value = entryOf(entries, id);
		const female = byId.get(id);
		// Closing decides where the non-pregnant go: only a round asks an exposed empty to leave.
		const mustLeave = !closing && female !== undefined && stillExposedOn(female, roundDate);
		const problem = closing && value.result === 'UNCHECKED' ? 'Falta el resultado' : entryProblem(value, mustLeave);

		if (problem) problems[id] = problem;
	});

	if (Object.keys(problems).length > 0) {
		throw new TactoIncompleteError(
			closing && missingToClose > 0
				? `Faltan ${missingToClose} vientre(s) pendientes sin resultado: cargalo o declaralo "Sin diagnóstico".`
				: 'Revisá las filas marcadas en rojo.',
			problems
		);
	}

	return Object.fromEntries(ids.map((id) => [id, entryOf(entries, id)]));
}
