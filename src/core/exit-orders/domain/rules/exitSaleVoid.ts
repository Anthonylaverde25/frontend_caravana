/** What voiding a sale lacks: its reason, and the DTE to annul at SENASA acknowledged. */
export function voidSaleProblems(reason: string, dteNumbers: string[], acknowledged: boolean): Record<string, string> {
	const problems: Record<string, string> = {};

	if (!reason.trim()) problems.reason = 'Indicá el motivo.';

	if (dteNumbers.length > 0 && !acknowledged)
		problems.dte_acknowledged = 'Confirmá que vas a anular el DTE en SENASA.';

	return problems;
}
