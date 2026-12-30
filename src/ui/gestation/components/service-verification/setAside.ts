import type { CategoryPair } from '@/core/batch-types/domain/batchCategoryFit';
import type { PlaceGroup } from '@/core/service-orders/domain/entities/ServicePlace';

const areMales = (group: PlaceGroup): boolean => group.kind === 'MALES_IN_SERVED';

/** Males that may stay in their batch may also go to one of the same paddock: they serve nobody. */
export const mayStayInPaddock = (group: PlaceGroup): boolean => areMales(group) && group.options.includes('ACCEPT');

/** What the ones set aside are, once each: the batch they go to has to take all of them. */
export const setAsideCategories = (group: PlaceGroup): CategoryPair[] => {
	const pairs = new Map<string, CategoryPair>();
	group.caravans.forEach(({ category_id, subcategory_id }) => {
		if (category_id != null) {
			pairs.set(`${category_id}:${subcategory_id ?? ''}`, {
				categoryId: category_id,
				subcategoryId: subcategory_id ?? null,
				sex: areMales(group) ? 'M' : 'H'
			});
		}
	});

	return [...pairs.values()];
};

/** "3 machos que no van al servicio" */
export const setAsideSubtitle = (group: PlaceGroup): string => {
	const count = group.caravans.length;
	const [one, many] = areMales(group) ? ['macho', 'machos'] : ['hembra', 'hembras'];

	return count === 1 ? `1 ${one} que no va al servicio` : `${count} ${many} que no van al servicio`;
};
