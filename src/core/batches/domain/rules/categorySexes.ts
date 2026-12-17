import { categorySexLabel } from '@/core/weighing/domain/rules/categorySexLabel';

/** A category with its sexes when it has both (Ternero): the shape a batch and a paddock share. */
interface SexedCategory<S extends { sex: 'M' | 'H' }> {
	name: string | null;
	sexes?: S[] | null;
}

/** The breakdown under a category's total: none when it has one sex, which would repeat the total. */
export const sexBreakdown = <S extends { sex: 'M' | 'H' }>(category: SexedCategory<S>): S[] =>
	(category.sexes?.length ?? 0) > 1 ? category.sexes! : [];

/** "Ternero", or "Ternero · hembras" when only one sex of it is there. */
export const categoryTitle = <S extends { sex: 'M' | 'H' }>(category: SexedCategory<S>): string =>
	categorySexLabel(category.name, category.sexes?.length === 1 ? category.sexes[0].sex : null);

export const sexPlural = (sex: 'M' | 'H') => (sex === 'M' ? 'machos' : 'hembras');

/** "faltan pesar 3": the kilos of a category only add the animals with a weight on record. */
export const unweighedLabel = (heads: number, weighed: number): string | null => {
	const missing = heads - weighed;

	if (missing <= 0) return null;

	return missing === 1 ? 'falta pesar 1' : `faltan pesar ${missing}`;
};
