import type { WeighingRowSex } from '../entities/Weighing';

/** "Ternero · machos", "Ternero · hembras", or the category name for both sexes. */
export const categorySexLabel = (name: string | null, sex?: WeighingRowSex | null) => {
	const category = name ?? 'Sin categoría';

	if (sex === 'M') return `${category} · machos`;

	if (sex === 'H') return `${category} · hembras`;

	return category;
};
