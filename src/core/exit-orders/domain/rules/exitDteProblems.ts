import type { ExitDteDraft } from '../entities/ExitLoad';

/** What a DTE loaded after the exit lacks, by the field it is about. */
export function exitDteProblems({ number, date, heads }: Omit<ExitDteDraft, 'headsTouched'>): Record<string, string> {
	const problems: Record<string, string> = {};

	if (!number.trim()) problems.dte_number = 'Indicá el número del DTE.';

	if (!date) problems.dte_date = 'Indicá la fecha del DTE.';

	if (!(Number(heads) >= 1)) problems.head_count = 'Indicá las cabezas del DTE.';

	return problems;
}

/** The head that left without a DTE yet: what the next one starts with. */
export const headsWithoutDte = (order: { exited_count: number; dte_head_count: number }): number =>
	Math.max(order.exited_count - order.dte_head_count, 1);
