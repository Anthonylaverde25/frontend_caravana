import { type WeaningAttempt, WeaningRejectedError } from '../domain/errors/WeaningErrors';

interface RefusalBody {
	message?: string;
	errors?: Record<string, string[]>;
	header_errors?: { message: string }[];
	row_errors?: { caravana: string; errors: { code?: string; message: string }[] }[];
}

const bodyOf = (error: unknown): RefusalBody | undefined =>
	(error as { response?: { data?: RefusalBody } } | null)?.response?.data;

/** The API's domain error body, or the first per-row / per-header problem of a DEST-01 422. */
export const reasonOf = (error: unknown): string | null => {
	const body = bodyOf(error);

	if (body?.errors) return Object.values(body.errors)[0]?.[0] ?? null;

	if (body?.header_errors?.[0]) return body.header_errors[0].message;

	const row = body?.row_errors?.[0];

	if (row?.errors[0]) return `${row.caravana}: ${row.errors[0].message}`;

	return body?.message ?? null;
};

/** A domain refusal that names calves and a DEST-01 422 both carry `row_errors`. */
export const refusalOf = (error: unknown, attempt: WeaningAttempt): WeaningRejectedError =>
	new WeaningRejectedError(
		attempt,
		reasonOf(error),
		(bodyOf(error)?.row_errors ?? []).map((row) => ({
			tag: row.caravana.trim().toUpperCase(),
			problems: row.errors.map(({ code, message }) => ({ code: code ?? '', message }))
		})),
		bodyOf(error)?.message ?? null
	);
