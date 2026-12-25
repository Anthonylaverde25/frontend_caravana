import { useEffect, useMemo, useState } from 'react';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import type { CategoryOption } from '@/features/categories/categoryLabels';
import type { TransferAnimalRow } from './activityTransfer';
import { currentKey, suggestedKey, targetOptions } from './targetCategory';

/**
 * The "Categoría destino" of each animal: the options its sex and line allow, the value chosen
 * (pre-filled with the likely one, editable). Registering what already happened starts on the
 * category the animal has: a change of category is a fact the user declares, never inferred.
 */
export function useTransferTargets(
	rows: TransferAnimalRow[],
	open: boolean,
	sourceId: number | undefined,
	suggest = true
) {
	const { categories } = useAnimalCategories();
	const [targets, setTargets] = useState<Record<number, string>>({});

	useEffect(() => {
		if (open) setTargets({});
	}, [open, sourceId, suggest]);

	const optionsByRow = useMemo(
		() => new Map<number, CategoryOption[]>(rows.map((row) => [row.id, targetOptions(categories, row)])),
		[rows, categories]
	);

	// Each animal starts on its likely category, once the catalogue is there; a value already
	// chosen is never overwritten.
	useEffect(() => {
		if (categories.length === 0 || rows.length === 0) return;

		setTargets((prev) => {
			const missing = rows.filter((row) => prev[row.id] === undefined);

			if (missing.length === 0) return prev;

			const next = { ...prev };
			missing.forEach((row) => {
				// A calf at foot that goes with its mother stays what it is.
				const key = suggest && row.tagged ? suggestedKey(categories, row) : currentKey(row);

				if (key) next[row.id] = key;
			});

			return next;
		});
	}, [rows, categories, suggest]);

	const setTarget = (caravanId: number, key: string) => setTargets((prev) => ({ ...prev, [caravanId]: key }));

	return { optionsByRow, targets, setTarget };
}
