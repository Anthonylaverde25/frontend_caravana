import type { CalfAtFootDecision } from './ExitOrder';

export interface ExitDtePayload {
	dte_number: string;
	dte_date: string;
	head_count: number;
	observations?: string | null;
}

export interface ExitLinePayload {
	caravan_id: number;
	weight_kg: number | null;
	weight_estimated: boolean;
	price_per_kg: number | null;
	amount: number | null;
	calf_decision: CalfAtFootDecision | null;
}

/** "Emitir orden" and its edit. */
export interface IssueExitOrderPayload {
	buyer_partner_id: number;
	exit_date: string;
	caravan_ids: number[];
	employee_id?: number | null;
	responsable: string | null;
	observations: string | null;
	/** The $/kg agreed with the buyer, per animal (optional). */
	agreed_prices: { caravan_id: number; price_per_kg: number }[];
}

/** One load of an issued order. */
export interface ExecuteExitOrderPayload {
	exit_date: string;
	exit_batch_id: number | null;
	lines: ExitLinePayload[];
	dte: ExitDtePayload | null;
	completed_by_employee_id?: number | null;
}

/** "Registrar egreso" and "Vender": the exit already happened. */
export interface RegisterExitPayload extends ExecuteExitOrderPayload {
	buyer_partner_id: number;
	employee_id?: number | null;
	responsable: string | null;
	observations: string | null;
}

export interface ExitLineDeathPayload {
	death_date: string;
	death_cause_id: number;
	observations: string | null;
	death_batch_id: number | null;
}

/** "Cerrar incompleta": why, and who did it when it was asked. */
export interface CloseExitOrderPayload {
	reason: string;
	completed_by_employee_id?: number | null;
}

/** «Anular venta»: why, and whether the DTE to annul at SENASA was acknowledged. */
export interface VoidExitSalePayload {
	reason: string;
	dte_acknowledged: boolean;
}
