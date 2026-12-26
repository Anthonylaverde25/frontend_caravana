import { useEffect, useMemo, useState } from 'react';
import type { BullHealthEvaluation } from '@/core/pre-service/domain/BullHealthEvaluation';
import type { EvaluationSheetRow } from '@/core/veterinary/domain/entities/EvaluationSheet';
import { sheetRowsOf } from '@/core/veterinary/domain/rules/evaluationSheet';

/** The rows of the sheet: one per bull chosen, edited one by one or all at once. */
export function useEvaluationSheetRows(bulls: BullHealthEvaluation[], selectedIds: number[]) {
	const [rows, setRows] = useState<EvaluationSheetRow[]>([]);

	// Stable identity of the selection, so changing it re-seeds the sheet instead of leaving stale
	// rows behind.
	const selectionKey = useMemo(() => [...selectedIds].sort((a, b) => a - b).join(','), [selectedIds]);

	useEffect(() => {
		setRows(sheetRowsOf(bulls, selectedIds));
		// selectionKey, not selectedIds: a new array with the same ids must not wipe edited rows.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [bulls, selectionKey]);

	return {
		rows,
		changeRow: (caravanId: number, field: keyof EvaluationSheetRow, value: unknown) =>
			setRows((prev) => prev.map((row) => (row.caravan_id === caravanId ? { ...row, [field]: value } : row))),
		removeRow: (caravanId: number) => setRows((prev) => prev.filter((row) => row.caravan_id !== caravanId)),
		changeAll: (field: keyof EvaluationSheetRow, value: unknown) =>
			setRows((prev) => prev.map((row) => ({ ...row, [field]: value })))
	};
}
