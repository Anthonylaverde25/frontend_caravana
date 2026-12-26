import type { WeighingIncidentDeclaration } from '@/core/weighing/domain/entities/WeighingIncident';
import type { BirthFieldPayload, BirthOutcome, RegisterBirthsPayload } from '../entities/BirthOrder';
import {
	type BirthRollFemale,
	type BirthRollValue,
	type BirthRollValues,
	emptyBirthValue,
	type RegisterBirthsHeader
} from '../entities/BirthRoll';
import { isDeclared, rowProblem } from './birthRow';

export const valueIn = (values: BirthRollValues, caravanId: number): BirthRollValue =>
	values[caravanId] ?? emptyBirthValue();

/** The females that have something to register: what happened, or that she did not calve in time. */
export const resolvedFemales = (females: BirthRollFemale[], values: BirthRollValues): BirthRollFemale[] =>
	females.filter((f) => isDeclared(valueIn(values, f.caravanId)));

/** What each resolved row still lacks, naming its female. */
export const roundProblems = (resolved: BirthRollFemale[], values: BirthRollValues): string[] =>
	resolved.flatMap((f) => {
		const problem = rowProblem(valueIn(values, f.caravanId));

		return problem ? [`${f.identification}: ${problem}.`] : [];
	});

/** What becomes of the females left without a result. */
export type LeftWithoutResult = 'no se registran' | 'siguen pendientes';

/** Why the round cannot be sent yet, or null when it can. */
export const roundBlocker = (resolvedCount: number, problems: string[], rest: LeftWithoutResult): string | null => {
	if (resolvedCount === 0) {
		return `Marcá el resultado de al menos un vientre. Los que quedan sin resultado ${rest}.`;
	}

	return problems.length > 0 ? `Revisá ${problems.length} fila(s) antes de registrar: ${problems[0]}` : null;
};

export const countByOutcome = (
	resolved: BirthRollFemale[],
	values: BirthRollValues
): Record<BirthOutcome | 'OVERDUE', number> => {
	const counts = { LIVE: 0, STILLBORN: 0, PERINATAL_DEATH: 0, ABORTION: 0, OVERDUE: 0 };

	resolved.forEach((f) => {
		const { outcome } = valueIn(values, f.caravanId);
		counts[outcome === '' ? 'OVERDUE' : outcome] += 1;
	});

	return counts;
};

/** Live calves without weight: still to mark «Se pesa después», and already marked. */
export const calvesWithoutWeight = (
	resolved: BirthRollFemale[],
	values: BirthRollValues
): { missingIds: number[]; weighLater: number } => {
	const blank = resolved
		.map((f) => ({ id: f.caravanId, value: valueIn(values, f.caravanId) }))
		.filter(({ value }) => value.outcome === 'LIVE' && value.calfWeight.trim() === '');

	return {
		missingIds: blank.filter(({ value }) => !value.calfNotWeighed).map(({ id }) => id),
		weighLater: blank.filter(({ value }) => value.calfNotWeighed).length
	};
};

/** The date of the round in every row with a result still without one. */
export const withMissingDates = (values: BirthRollValues, date: string): BirthRollValues =>
	Object.fromEntries(
		Object.entries(values).map(([id, value]) => [
			id,
			isDeclared(value) && !value.birthDate ? { ...value, birthDate: date } : value
		])
	);

/**
 * Only the females with a result travel: the ones left empty did not calve yet. Each calving goes to
 * the birth order of its season (its service order), which the season's first calving opens with
 * every female still pregnant in it.
 */
export const toRegisterPayload = (
	header: RegisterBirthsHeader,
	animals: BirthFieldPayload[],
	weighingIncident: WeighingIncidentDeclaration | null
): RegisterBirthsPayload => ({
	period_start: null,
	period_end: null,
	employee_id: header.employeeId,
	completed_by_employee_id: header.completedByEmployeeId,
	observations: header.observations.trim() || null,
	animals,
	weighing_incident: weighingIncident
});
