import type { ExitDteDraft, ExitHeader, ExitLoadMode, ExitRow, PricedLine } from '../entities/ExitLoad';
import type {
	ExecuteExitOrderPayload,
	ExitDtePayload,
	ExitLinePayload,
	IssueExitOrderPayload,
	RegisterExitPayload
} from '../entities/ExitOrderPayloads';

/** The heads of the DTE: those of the load, until they are typed by hand. */
export const dteHeadsOf = (dte: ExitDteDraft, heads: number): string =>
	dte.headsTouched ? dte.heads : heads > 0 ? String(heads) : '';

/** The DTE goes when its number was given; an issued order carries none yet. */
export const dtePayloadOf = (mode: ExitLoadMode, dte: ExitDteDraft, heads: string): ExitDtePayload | null =>
	mode !== 'issue' && dte.number.trim() !== ''
		? { dte_number: dte.number.trim(), dte_date: dte.date, head_count: Number(heads) }
		: null;

/** The $/kg agreed at issue, animal by animal: by kg, or by the category of each. */
const agreedPricesOf = (ids: number[], priced: Map<number, PricedLine>): IssueExitOrderPayload['agreed_prices'] =>
	ids.flatMap((id) => {
		const price = priced.get(id)?.pricePerKg;

		return price != null ? [{ caravan_id: id, price_per_kg: price }] : [];
	});

interface ExitLoadToSend {
	header: ExitHeader;
	rows: ExitRow[];
	priced: Map<number, PricedLine>;
	lines: ExitLinePayload[];
	dte: ExitDtePayload | null;
}

/** What each mode of the load sends: the order issued, one load of it, or the sale already done. */
export function exitLoadPayloads({ header, rows, priced, lines, dte }: ExitLoadToSend): {
	issue: IssueExitOrderPayload;
	execute: ExecuteExitOrderPayload;
	register: RegisterExitPayload;
} {
	const leavingIds = rows.filter((row) => row.leaves).map((row) => row.caravanId);
	const execute = {
		exit_date: header.exitDate,
		exit_batch_id: header.exitBatchId,
		lines,
		dte,
		completed_by_employee_id: header.completedByEmployeeId
	};
	const sale = {
		buyer_partner_id: header.buyerId ?? 0,
		employee_id: header.employeeId,
		responsable: header.employeeId ? null : header.responsable.trim() || null,
		observations: header.observations.trim() || null
	};

	return {
		issue: {
			...sale,
			exit_date: header.exitDate,
			caravan_ids: leavingIds,
			agreed_prices: agreedPricesOf(leavingIds, priced)
		},
		execute,
		register: { ...execute, ...sale }
	};
}
