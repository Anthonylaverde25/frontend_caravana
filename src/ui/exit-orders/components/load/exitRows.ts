import type { ExitDteDraft, ExitPricing } from '@/core/exit-orders/domain/entities/ExitLoad';
import type { CalfAtFootDecision } from '@/features/exit-orders/types';

export type { ExitLoadMode, ExitRow } from '@/core/exit-orders/domain/entities/ExitLoad';

/** Columns of the load grid: check, tag, batch, weight, amount and the row status. */
export const EXIT_GRID_COLUMNS = 6;

/** What the screen carries from "Vender" to the full screen. */
export interface ExitLoadPrefill {
	buyerId?: number | null;
	exitDate?: string;
	rows?: { caravanId: number; weight?: string }[];
	calfDecisions?: Record<number, CalfAtFootDecision>;
	pricing?: ExitPricing;
	dte?: Omit<ExitDteDraft, 'headsTouched'>;
}

/** The first objection of the server to the row, if any. */
export const rowError = (errors: Record<string, string> | undefined): string | undefined =>
	errors ? Object.values(errors)[0] : undefined;
