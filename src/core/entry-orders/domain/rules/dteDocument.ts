import type { LoadDtePayload } from '../entities/EntryOrderPayloads';
import type { DteHeaderError } from '../errors/EntryOrderErrors';

/** A DTE as it is being written. */
export interface WrittenDte {
	dteNumber: string;
	dteDate: string;
	headCount: string;
	observations: string;
}

/** The whole head written, zero while there is none. */
export const headsOfDte = (headCount: string): number => Math.trunc(Number(headCount) || 0);

/**
 * What a DTE lacks before asking the server. The paper is required: every movement of bovines is
 * covered by its DT-e (Res. SENASA 841/2025). `fallbackHead` stands for a head count left blank
 * ("Registrar ingreso": the animals loaded).
 */
export const dteProblemsOf = (dte: WrittenDte, fallbackHead = 0): DteHeaderError[] => {
	const heads = dte.headCount === '' ? fallbackHead : headsOfDte(dte.headCount);
	const problems: DteHeaderError[] = [];

	if (dte.dteNumber.trim() === '')
		problems.push({
			field: 'dte_number',
			code: 'DTE_REQUIRED',
			message: 'Falta el número de DTE: es obligatorio.'
		});

	if (dte.dteDate === '')
		problems.push({ field: 'dte_date', code: 'DTE_DATE_MISSING', message: 'Falta la fecha del DTE.' });

	if (heads < 1)
		problems.push({ field: 'head_count', code: 'HEAD_COUNT_INVALID', message: 'Indicá cuántas cabezas vienen.' });

	return problems;
};

export const dtePayloadOf = (dte: WrittenDte): LoadDtePayload => ({
	dte_number: dte.dteNumber.trim(),
	dte_date: dte.dteDate,
	head_count: headsOfDte(dte.headCount),
	observations: dte.observations.trim() || null
});
