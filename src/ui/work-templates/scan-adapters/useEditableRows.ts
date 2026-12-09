import { useState } from 'react';
import type { WorkTemplateScanRow } from '../components/scan/types';

/** Rows of a single-table sheet (ING-01, TOR-01, LSER-01), edited by position. */
export function useEditableRows() {
	const [rows, setRows] = useState<WorkTemplateScanRow[]>([]);

	return {
		rows,
		setRows,
		changeCell: (index: number, field: keyof WorkTemplateScanRow, value: unknown) =>
			setRows((prev) => {
				const updated = [...prev];
				updated[index] = { ...updated[index], [field]: value };
				return updated;
			}),
		addRow: (row: WorkTemplateScanRow) => setRows((prev) => [...prev, row]),
		deleteRow: (index: number) => setRows((prev) => prev.filter((_, idx) => idx !== index))
	};
}
