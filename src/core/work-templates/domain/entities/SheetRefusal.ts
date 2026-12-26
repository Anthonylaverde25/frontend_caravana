/** One thing the server objected to, with its code. */
export interface SheetError {
	code: string;
	message: string;
	/** The cell, when the objection is about one. */
	field?: string;
}

export interface SheetHeaderError extends SheetError {
	field: string;
}

export interface SheetRowErrors {
	/** Position in the rows that were sent. */
	row_index: number;
	caravana: string;
	errors: SheetError[];
}

/** Why the server did not take a sheet. Nothing of it was saved: a sheet is all or nothing. */
export interface SheetRefusal {
	message: string | null;
	headerErrors: SheetHeaderError[];
	rowErrors: SheetRowErrors[];
	/** The fields whose shape is wrong, when it was refused before looking at the animals. */
	fieldErrors: Record<string, string[]> | null;
}
