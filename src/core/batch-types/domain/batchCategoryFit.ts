import type { BatchType } from './entities/BatchType';

/** A category and, optionally, one of its subcategories and the animal's sex. */
export interface CategoryPair {
	categoryId: number;
	subcategoryId: number | null;
	/** The animal's sex; null or absent when unknown (a row's sex is then not held against it). */
	sex?: 'M' | 'H' | null;
}

/** "M" / "H" from whatever the API or a row carries; anything else is unknown. */
export const sexOf = (value: unknown): 'M' | 'H' | null => (value === 'M' || value === 'H' ? value : null);

/** The subcategories that some type receives by name. */
export const claimedSubcategories = (batchTypes: BatchType[]): Set<string> =>
	new Set(
		batchTypes.flatMap((t) =>
			(t.accepted_categories ?? [])
				.filter((a) => a.subcategory_id != null)
				.map((a) => `${a.category_id}:${a.subcategory_id}`)
		)
	);

/**
 * How well a type receives a pair: 2 = that very subcategory, 1 = the whole category, 0 = not at all.
 * A row with a sex only receives that sex ("Ternero en Recría Macho" names Ternero, male only).
 *
 * A subcategory some type claims for itself is not received by the types that take the whole
 * category: Vaquillona / Reposición belongs to "Vientres de Reposición", never to the commercial
 * "Vaquillonas de Recría", because replacement and commercial heifers are never mixed.
 */
export function pairFit(type: BatchType, pair: CategoryPair, claimed: Set<string>): number {
	const rows = (type.accepted_categories ?? []).filter(
		(a) => a.category_id === pair.categoryId && (a.sex == null || pair.sex == null || a.sex === pair.sex)
	);

	if (pair.subcategoryId != null && rows.some((a) => a.subcategory_id === pair.subcategoryId)) return 2;

	if (pair.subcategoryId != null && claimed.has(`${pair.categoryId}:${pair.subcategoryId}`)) return 0;

	return rows.some((a) => a.subcategory_id == null) ? 1 : 0;
}

/**
 * Whether a batch of this type may receive animals of these categories: its type takes them, or it
 * is a general one (Operativo, Destete…). The same rule the backend enforces (`BatchCategoryFit`):
 * here it only narrows what a screen offers, the server still decides.
 */
export function batchTypeAccepts(batchTypes: BatchType[], batchTypeId: number | null | undefined, pairs: CategoryPair[]): boolean {
	const type = batchTypes.find((t) => t.id === batchTypeId);

	// A type the catalogue does not describe is not hidden: nothing says it is wrong.
	if (!type) return true;

	if (type.is_selectable === false) return false;

	if (!type.accepted_categories?.length) return true;

	const claimed = claimedSubcategories(batchTypes);

	return pairs.every((pair) => pairFit(type, pair, claimed) > 0);
}
