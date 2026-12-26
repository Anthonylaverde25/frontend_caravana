import type { SheetError, SheetHeaderError, SheetRefusal } from '../entities/SheetRefusal';

/**
 * Errors keyed by row id instead of by position, so deleting or editing a row in the repair
 * screen does not shift the remaining messages onto the wrong animals.
 */
export interface SheetRepair {
	message: string;
	headerErrors: SheetHeaderError[];
	rowErrorsById: Record<string, SheetError[]>;
	editedRowIds: Set<string>;
}

/** The errors of each row, by its id. `rowIds` are the rows sent, in the order they were sent. */
export const rowErrorsById = ({ rowErrors }: SheetRefusal, rowIds: string[]): Record<string, SheetError[]> =>
	Object.fromEntries(
		rowErrors
			.filter(({ row_index }) => rowIds[row_index] !== undefined)
			.map(({ row_index, errors }) => [rowIds[row_index], errors])
	);

/** A refusal as the repair screen shows it. `fieldOf` names the header box of a field sent. */
export function repairOf(
	refusal: SheetRefusal,
	rowIds: string[],
	fieldOf: (field: string) => string = (field) => field
): SheetRepair {
	const byRow = rowErrorsById(refusal, rowIds);
	const headerErrors = refusal.fieldErrors
		? Object.entries(refusal.fieldErrors).map(([field, messages]) => ({
				field: fieldOf(field),
				code: 'INVALID_FIELD',
				message: messages[0] ?? 'Dato inválido.'
			}))
		: refusal.headerErrors;
	// A domain rejection without per-row detail still has to be shown on the repair screen.
	const isUnexplained = headerErrors.length === 0 && Object.keys(byRow).length === 0;

	return {
		message: refusal.message ?? 'La planilla tiene errores. Corríjalos antes de confirmar.',
		headerErrors: isUnexplained
			? [{ field: 'general', code: 'DOMAIN_ERROR', message: refusal.message ?? 'La planilla fue rechazada.' }]
			: headerErrors,
		rowErrorsById: byRow,
		editedRowIds: new Set()
	};
}

/** The row was edited since: its old errors no longer guide. */
export const withRowEdited = (repair: SheetRepair, rowId: string): SheetRepair => ({
	...repair,
	editedRowIds: new Set(repair.editedRowIds).add(rowId)
});
