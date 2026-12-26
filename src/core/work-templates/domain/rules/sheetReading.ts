import type { SheetReading } from '../entities/SheetReading';

/** The template the AI recognised; undefined when it recognised none. */
export const templateOf = (reading: SheetReading): string | undefined => reading?.identified_template?.code;

/** Why a page does not belong to the sheet under review; null when it is of its template. */
export const wrongTemplateProblem = (reading: SheetReading, expected: string, fileName: string): string | null => {
	const found = templateOf(reading);

	return found === expected
		? null
		: `La hoja "${fileName}" no es una planilla ${expected}${found ? ` (se detectó ${found})` : ''}.`;
};
