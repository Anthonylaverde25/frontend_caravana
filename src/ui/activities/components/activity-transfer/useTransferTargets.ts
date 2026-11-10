import { useEffect, useMemo, useState } from 'react';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import type { CategoryOption } from '@/features/categories/categoryLabels';
import type { TransferAnimalRow } from './activityTransfer';
import { suggestedKey, targetOptions, targetWarning } from './targetCategory';

/**
 * The "Categoría destino" of each animal: the options its sex and line allow, the value chosen
 * (pre-filled with the likely one, editable), and the warning the row should show.
 */
export function useTransferTargets(rows: TransferAnimalRow[], open: boolean, sourceId: number | undefined) {
	const { categories } = useAnimalCategories();
	const [targets, setTargets] = useState<Record<number, string>>({});

	useEffect(() => {
		if (open) setTargets({});
	}, [open, sourceId]);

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
				const key = suggestedKey(categories, row);

				if (key) next[row.id] = key;
			});

			return next;
		});
	}, [rows, categories]);

	const warnings = useMemo(
		() =>
			Object.fromEntries(rows.map((row) => [row.id, targetWarning(categories, row, targets[row.id])])) as Record<
				number,
				string | undefined
			>,
		[rows, categories, targets]
	);

	const setTarget = (caravanId: number, key: string) => setTargets((prev) => ({ ...prev, [caravanId]: key }));

	return { optionsByRow, targets, warnings, setTarget };
}
