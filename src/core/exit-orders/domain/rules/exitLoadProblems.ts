import type { ExitHeader, ExitLoadMode } from '../entities/ExitLoad';
import type { ExitDtePayload } from '../entities/ExitOrderPayloads';

export interface ExitLoadToCheck {
	mode: ExitLoadMode;
	/** Rows of the grid, marked or not. */
	rows: number;
	/** Head that leave, calves at foot included. */
	heads: number;
	header: Pick<ExitHeader, 'buyerId' | 'exitDate'>;
	dte: ExitDtePayload | null;
	today: string;
}

/** What blocks sending, said in plain words; the server checks each animal after. */
export function exitLoadProblems({ mode, rows, heads, header, dte, today }: ExitLoadToCheck): string[] {
	const problems: string[] = [];

	if (heads === 0)
		problems.push(
			mode === 'execute'
				? 'Marcá los animales que subieron.'
				: rows > 0
					? 'Marcá al menos un animal.'
					: 'Agregá los animales que salen.'
		);

	if (mode !== 'execute' && header.buyerId == null) problems.push('Elegí el comprador.');

	if (!header.exitDate) problems.push('Indicá la fecha.');
	else if (mode !== 'issue' && header.exitDate > today) problems.push('La fecha del egreso no puede ser futura.');

	if (dte && (!dte.dte_date || !(dte.head_count >= 1)))
		problems.push('Completá la fecha y las cabezas del DTE, o dejá el número vacío.');

	return problems;
}
