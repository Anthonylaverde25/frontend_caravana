import type { BatchCategoryCount } from '@/core/batches/domain/entities/BatchOverview';
import type { WeighingRowSex } from '@/core/weighing/domain/entities/Weighing';
import type { BatchWeighingFormState, WeighingSheetCategory } from './batchWeighingFormModel';

/** "Ternero · machos", "Ternero · hembras", or the category name for both sexes. */
export const sexLabel = (name: string | null, sex?: WeighingRowSex | null) => {
	const category = name ?? 'Sin categoría';

	if (sex === 'M') return `${category} · machos`;

	if (sex === 'H') return `${category} · hembras`;

	return category;
};

/** A category whose animals of both sexes are present: the operator says whether they went together. */
export interface SexSplitCategory {
	key: string;
	name: string;
}

export function sexSplitCategories(
	rows: { category_id: number | null; name: string | null; sex?: WeighingRowSex | null }[]
): SexSplitCategory[] {
	const sexes = new Map<string, { name: string; seen: Set<string> }>();
	rows.forEach((row) => {
		if (!row.sex) return;

		const key = String(row.category_id ?? 'none');
		const entry = sexes.get(key) ?? { name: row.name ?? 'Sin categoría', seen: new Set<string>() };
		entry.seen.add(row.sex);
		sexes.set(key, entry);
	});

	return [...sexes.entries()].filter(([, e]) => e.seen.size > 1).map(([key, e]) => ({ key, name: e.name }));
}

/**
 * The rows of a batch's sheet: a category of both sexes splits into one row per sex, unless the
 * operator said its males and females went through together.
 */
export function batchSheetRows(categories: BatchCategoryCount[], sexesTogether: Set<string>): WeighingSheetCategory[] {
	return categories.flatMap((category) => {
		const key = String(category.category_id ?? 'none');

		if (!category.sexes?.length || (sexesTogether.has(key) && category.sexes.length > 1)) return [category];

		return category.sexes.map((part) => ({
			...category,
			key: `${key}:${part.sex}`,
			sex: part.sex,
			name: sexLabel(category.name, part.sex),
			count: part.count,
			weighed_count: part.weighed_count,
			average_weight: part.average_weight
		}));
	});
}

/** The batch's composition as sex-split rows, for the switch of each category of both sexes. */
export const batchSexRows = (categories: BatchCategoryCount[]) =>
	categories.flatMap((c) =>
		(c.sexes ?? []).map((part) => ({ category_id: c.category_id, name: c.name, sex: part.sex }))
	);

/** What was typed for a category whose rows change (split or merged by sex) no longer has a row. */
export function dropRowsOf(form: BatchWeighingFormState, categoryId: string): Partial<BatchWeighingFormState> {
	const belongs = (key: string) => key === categoryId || key.startsWith(`${categoryId}:`);
	return {
		averages: Object.fromEntries(Object.entries(form.averages).filter(([key]) => !belongs(key))),
		groups: form.groups.map((g) => (belongs(g.categoryKey) ? { ...g, categoryKey: '' } : g))
	};
}
