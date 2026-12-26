import type { BirthOutcome } from '@/core/birth-orders/domain/entities/BirthOrder';
import { BirthOrderRejectedError } from '@/core/birth-orders/domain/errors/BirthOrderErrors';
import { reasonOf } from '@/core/birth-orders/infrastructure/birthOrderRefusal';

export type * from '@/core/birth-orders/domain/entities/BirthOrder';
export { isOpenBirthLine, isResolvedBirthLine } from '@/core/birth-orders/domain/rules/birthLines';

/** The outcomes the sheet and the screen offer. */
export const BIRTH_OUTCOMES: BirthOutcome[] = ['LIVE', 'STILLBORN', 'PERINATAL_DEATH'];

export const BIRTH_OUTCOME_LABELS: Record<BirthOutcome, string> = {
	LIVE: 'Parió',
	STILLBORN: 'Nació muerto',
	PERINATAL_DEATH: 'Murió al pie',
	ABORTION: 'Aborto'
};

/** The letters the PAR-01 sheet prints next to each box, and the ones the scan reads back. */
export const BIRTH_OUTCOME_MARKS: Record<BirthOutcome, string> = {
	LIVE: 'V',
	STILLBORN: 'NM',
	PERINATAL_DEATH: 'M',
	ABORTION: 'A'
};

/** The box "Atrasada" (N): she passed her due date without calving. */
export const OVERDUE_MARK = 'N';

const normalizeMark = (text: string | null | undefined): string =>
	(text ?? '')
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.trim()
		.toUpperCase()
		.replace(/\s+/g, ' ');

/** One outcome as a sheet or a screen wrote it, or null when it is none of the three. */
export const birthOutcomeFromText = (text: string | null | undefined): BirthOutcome | null => {
	const value = normalizeMark(text);

	if (['LIVE', 'V', 'VIVO', 'VIVA', 'PARIO', 'PARTO', 'NACIO VIVO'].includes(value)) return 'LIVE';
	if (['STILLBORN', 'NM', 'NACIO MUERTO', 'NACIDO MUERTO', 'NACIDA MUERTA', 'MUERTO AL NACER'].includes(value)) return 'STILLBORN';
	if (['PERINATAL_DEATH', 'M', 'MURIO', 'MUERTO', 'MUERTA', 'MURIO AL PIE', 'MUERTO AL PIE'].includes(value)) return 'PERINATAL_DEATH';

	return null;
};

/** The "resultado" cell, read: at most one outcome, plus the N. The mirror of the API's BirthSheetMark. */
export interface BirthSheetMark {
	outcome: BirthOutcome | null;
	overdue: boolean;
	abortion: boolean;
	/** Two outcomes at once, or something that is not a mark. */
	ambiguous: boolean;
	empty: boolean;
}

export const parseBirthSheetMark = (text: string | null | undefined): BirthSheetMark => {
	const value = normalizeMark(text);
	const outcomes = new Set<BirthOutcome>();
	let overdue = false;
	let abortion = false;
	let unknown = false;

	const parts = value === '' ? [] : value.split(/[,;/+|]+/).map((part) => part.trim()).filter(Boolean);
	const tokens = parts.flatMap((part) =>
		birthOutcomeFromText(part) || ['N', 'NO PARIO', 'ATRASADA', 'ATRASO'].includes(part) || part.includes(' ') === false
			? [part]
			: part.split(' ')
	);

	tokens.forEach((token) => {
		const outcome = birthOutcomeFromText(token);

		if (outcome) outcomes.add(outcome);
		else if (['N', 'NO PARIO', 'ATRASADA', 'ATRASO', 'OVERDUE'].includes(token)) overdue = true;
		else if (['A', 'ABORTO', 'ABORTADA', 'ABORTION'].includes(token)) abortion = true;
		else unknown = true;
	});

	return {
		outcome: outcomes.size === 1 ? [...outcomes][0] : null,
		overdue,
		abortion,
		ambiguous: outcomes.size > 1 || unknown,
		empty: tokens.length === 0
	};
};

/** The cell a sheet would carry for an outcome and the N: "N, V", "NM", "N". */
export const birthSheetMarkText = (outcome: BirthOutcome | null, overdue: boolean): string =>
	[overdue ? OVERDUE_MARK : null, outcome ? BIRTH_OUTCOME_MARKS[outcome] : null].filter(Boolean).join(', ');

export const GESTATION_STAGE_LABELS: Record<string, string> = { head: 'Cabeza', body: 'Cuerpo', tail: 'Cola' };

/** Why the server refused it, or the fallback when it did not say. */
export const birthOrderErrorMessage = (error: unknown, fallback: string): string =>
	(error instanceof BirthOrderRejectedError ? error.reason : reasonOf(error)) ?? fallback;
