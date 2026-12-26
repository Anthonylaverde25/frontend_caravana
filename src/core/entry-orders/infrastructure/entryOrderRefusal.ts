import {
	type DteHeaderError,
	type DteRowError,
	type EntryOrderAttempt,
	EntryOrderRejectedError
} from '../domain/errors/EntryOrderErrors';

/** What a 422 of the API says, in the three shapes it can come: form, domain or DTE rows. */
export interface EntryOrderApiError {
	message?: string;
	code?: string;
	field?: string | null;
	errors?: Record<string, string[]>;
	header_errors?: DteHeaderError[];
	row_errors?: DteRowError[];
}

export const entryOrderApiError = (error: unknown): EntryOrderApiError | null =>
	(error as { response?: { data?: EntryOrderApiError } } | null)?.response?.data ?? null;

/** A form error on a received animal ("animals.3.weight", "dte.animals.3.weight"): its row and field. */
const ANIMAL_FIELD = /^(?:dte\.)?animals\.(\d+)\.(\w+)$/;

/**
 * The cells of a refusal: those the domain reports, plus the form errors on a received animal (a
 * weight over the limit), so both are drawn on their cell.
 */
const cellsOf = (body: EntryOrderApiError | null): DteRowError[] => [
	...(body?.row_errors ?? []),
	...Object.entries(body?.errors ?? {}).flatMap(([key, messages]) => {
		const match = ANIMAL_FIELD.exec(key);

		return match ? [{ row: Number(match[1]), field: match[2], code: 'INVALID', message: messages[0] }] : [];
	})
];

/**
 * The header fields of a refusal. The form errors are read only where the document is written: on
 * "Registrar ingreso" it travels inside the entry ("dte.dte_date"), and the animals go on their row.
 */
const headersOf = (attempt: EntryOrderAttempt, body: EntryOrderApiError | null): DteHeaderError[] => {
	const headers = body?.header_errors ?? [];
	const form = Object.entries(body?.errors ?? {});
	const asHeader = ([field, messages]: [string, string[]]) => ({ field, code: 'INVALID', message: messages[0] });

	if (attempt === 'loadDte' || attempt === 'attachDocument') return [...headers, ...form.map(asHeader)];

	if (attempt !== 'register' || headers.length > 0) return headers;

	return form
		.filter(([field]) => field.startsWith('dte.') && !field.startsWith('dte.animals.'))
		.map(([field, messages]) => asHeader([field.replace('dte.', ''), messages]));
};

/** The first thing the API says, in its own words, or null when it says nothing. */
const reasonOf = (body: EntryOrderApiError | null): string | null => {
	if (body?.errors) {
		const [key, messages] = Object.entries(body.errors)[0] ?? [];
		const animal = key ? ANIMAL_FIELD.exec(key) : null;

		if (!messages?.[0]) return null;

		return animal ? `Fila ${Number(animal[1]) + 1}: ${messages[0]}` : messages[0];
	}

	if (body?.header_errors?.[0]) return body.header_errors[0].message;

	if (body?.row_errors?.[0]) return `Fila ${body.row_errors[0].row + 1}: ${body.row_errors[0].message}`;

	return body?.message ?? null;
};

export const entryOrderErrorMessage = (error: unknown, fallback: string): string =>
	reasonOf(entryOrderApiError(error)) ?? fallback;

export const refusalOf = (error: unknown, attempt: EntryOrderAttempt): EntryOrderRejectedError => {
	const body = entryOrderApiError(error);

	return new EntryOrderRejectedError(
		attempt,
		reasonOf(body),
		headersOf(attempt, body),
		body?.row_errors ?? [],
		cellsOf(body),
		body?.message ?? null
	);
};
