import { useCallback, useEffect, useState } from 'react';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import { formatRange, pregnantToCull, weightOutOfRange } from '@/features/transfer-orders/zootechnicalFlags';
import type { TransferRowError } from '@/features/transfer-orders/types';
import type { TransferAnimalRow } from '../activityTransfer';
import { chuteDraftError, parseWeight, type ChuteDraft } from './chuteFields';

/** What a 422 of the register endpoint carries about rows. */
export interface ChuteValidationBody {
	row_errors?: TransferRowError[];
	errors?: Record<string, string[]>;
}

type Pair = { categoryId: number; subcategoryId: number | null };

/**
 * The chute data of a registered transfer: what was typed for each animal, the warnings the
 * backend will give (seen while deciding), and what it refused, on the row it belongs to.
 */
export function useChuteFieldData(rows: TransferAnimalRow[], open: boolean, sourceId: number | undefined) {
	const { categories } = useAnimalCategories();
	const [drafts, setDrafts] = useState<Record<number, ChuteDraft>>({});
	const [serverErrors, setServerErrors] = useState<Record<number, string>>({});

	useEffect(() => {
		if (!open) return;

		setDrafts({});
		setServerErrors({});
	}, [open, sourceId]);

	/** Typing on a row is answering what the server said about it: the error goes. */
	const update = useCallback((caravanId: number, patch: Partial<ChuteDraft>) => {
		setDrafts((prev) => ({ ...prev, [caravanId]: { ...prev[caravanId], ...patch } }));
		setServerErrors((prev) => {
			if (!prev[caravanId]) return prev;

			const next = { ...prev };
			delete next[caravanId];

			return next;
		});
	}, []);

	const clearError = useCallback((caravanId: number) => {
		setServerErrors((prev) => {
			if (!prev[caravanId]) return prev;

			const next = { ...prev };
			delete next[caravanId];

			return next;
		});
	}, []);

	/**
	 * Spreads a 422 over the rows: the movement names the caravan, request validation names the
	 * index of the animal in the payload that was sent. Answers how many rows it marked.
	 */
	const applyServerErrors = (body: ChuteValidationBody | undefined, sentIds: number[]): number => {
		const idByTag = new Map(rows.filter((r) => r.tagged).map((r) => [r.tag.toUpperCase(), r.id]));
		const byId: Record<number, string> = {};
		const push = (id: number | undefined, message: string) => {
			if (id != null) byId[id] = byId[id] ? `${byId[id]} · ${message}` : message;
		};

		body?.row_errors?.forEach((row) =>
			row.errors.forEach((error) => push(idByTag.get(row.caravana.toUpperCase()), error.message))
		);
		Object.entries(body?.errors ?? {}).forEach(([field, messages]) => {
			const match = /^animals\.(\d+)\./.exec(field);

			if (match) messages.forEach((message) => push(sentIds[Number(match[1])], message));
		});

		setServerErrors((prev) => ({ ...prev, ...byId }));

		return Object.keys(byId).length;
	};

	const errorOf = (caravanId: number): string | undefined =>
		chuteDraftError(drafts[caravanId]) ?? serverErrors[caravanId];

	/** A pregnant female to finishing or to a cull subcategory, a weight outside the new range. */
	const warningOf = (row: TransferAnimalRow, target: Pair | null, activityCode: string | null): string | undefined => {
		const pair = target ?? (row.categoryId != null ? { categoryId: row.categoryId, subcategoryId: row.subcategoryId } : null);
		const category = categories.find((c) => c.id === pair?.categoryId);
		const subcategoryCode = category?.subcategories?.find((s) => s.id === pair?.subcategoryId)?.code ?? null;
		const notes: string[] = [];

		if (pregnantToCull({ gestationMonths: row.gestationMonths, destinationActivityCode: activityCode, subcategoryCode })) {
			notes.push(`Preñada (${row.gestationMonths} m) a terminación o descarte. Se puede registrar igual.`);
		}

		if (target && target.categoryId !== row.categoryId) {
			const typed = parseWeight(drafts[row.id]?.weight);
			const range = weightOutOfRange(category, typed != null && !Number.isNaN(typed) ? typed : row.weight);

			if (range) notes.push(`Peso fuera del rango de ${category?.name} (${formatRange(range)}). Se puede registrar igual.`);
		}

		return notes.length > 0 ? notes.join(' ') : undefined;
	};

	/** The first moving animal whose typed data cannot be sent: registering waits for it. */
	const invalidOf = (moving: TransferAnimalRow[]): TransferAnimalRow | null =>
		moving.find((row) => chuteDraftError(drafts[row.id]) !== null) ?? null;

	return { drafts, update, clearError, applyServerErrors, errorOf, warningOf, invalidOf };
}

export type ChuteFieldData = ReturnType<typeof useChuteFieldData>;
