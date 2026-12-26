/** Errors by field of a 422: those naming a row ("lines.2.weight_kg") and the rest. */
export interface ExitServerErrors {
	byRow: Record<number, Record<string, string>>;
	general: Record<string, string>;
}

export const NO_ERRORS: ExitServerErrors = { byRow: {}, general: {} };

/**
 * Spreads a 422 over the grid. Keys name the position of the row in the payload sent: `lines.N.*`
 * on a load, `caravan_ids.N` on an issued order.
 */
export function spreadErrors(errors: Record<string, string[]> | undefined, sentIds: number[]): ExitServerErrors {
	const result: ExitServerErrors = { byRow: {}, general: {} };

	Object.entries(errors ?? {}).forEach(([key, messages]) => {
		const match = key.match(/^(?:lines|caravan_ids)\.(\d+)(?:\.(\w+))?$/);
		const caravanId = match ? sentIds[Number(match[1])] : undefined;

		if (caravanId == null) {
			result.general[key] = messages[0];
			return;
		}

		result.byRow[caravanId] = { ...result.byRow[caravanId], [match?.[2] ?? 'caravan_id']: messages[0] };
	});

	return result;
}
