import type { BirthRowError } from '../domain/entities/BirthOrder';
import { type BirthOrderAttempt, BirthOrderRejectedError } from '../domain/errors/BirthOrderErrors';

interface RefusalBody {
	message?: string;
	errors?: Record<string, string[]>;
	header_errors?: { message: string }[];
	row_errors?: BirthRowError[];
}

const bodyOf = (error: unknown): RefusalBody | undefined =>
	(error as { response?: { data?: RefusalBody } } | null)?.response?.data;

/** The API's domain error body, or the first per-row / per-header problem of a PAR-01 422. */
export const reasonOf = (error: unknown): string | null => {
	const body = bodyOf(error);

	if (body?.errors) return Object.values(body.errors)[0]?.[0] ?? null;

	if (body?.header_errors?.[0]) return body.header_errors[0].message;

	const row = body?.row_errors?.[0];

	if (row?.errors[0]) return `${row.caravana_madre}: ${row.errors[0].message}`;

	return body?.message ?? null;
};

export const refusalOf = (error: unknown, attempt: BirthOrderAttempt): BirthOrderRejectedError =>
	new BirthOrderRejectedError(
		attempt,
		reasonOf(error),
		bodyOf(error)?.row_errors ?? [],
		bodyOf(error)?.message ?? null
	);
