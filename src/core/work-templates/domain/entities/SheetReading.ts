/**
 * A record as the AI read it from paper: every cell as `{ value, confidence }`. Free-form by design,
 * each template maps the fields it knows.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the AI payload has no fixed schema
export type ReadRecord = Record<string, any>;

/** What the AI read on the photo of one sheet. */
export interface SheetReading {
	identified_template?: { code?: string; title?: string } | null;
	context?: ReadRecord;
	data?: { mapped_rows?: ReadRecord[] }[];
	[key: string]: unknown;
}
