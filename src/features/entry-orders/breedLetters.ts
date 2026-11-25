import type { EntryOrderBreed, EntryOrderCategory } from './types';

/**
 * The breeds of a category line: the ones declared for it, or — on an order whose breeds are for
 * the whole troop — every breed, when the troop has a single line.
 */
export const breedsOfCategory = (
	order: { breeds: EntryOrderBreed[]; categories: Pick<EntryOrderCategory, 'position'>[] },
	position: number
): EntryOrderBreed[] => {
	const own = order.breeds.filter((breed) => breed.category_position === position);

	if (own.length > 0) return own;

	const troopWide = order.breeds.filter((breed) => breed.category_position == null);

	return order.categories.length === 1 || position === order.categories[0]?.position ? troopWide : [];
};

/**
 * The letter each breed carries on paper (ING-02, ING-03 and their scan read the same one): only a
 * category with two or more breeds needs one, because only there the chute tells them apart line by
 * line. Letters run A, B, C… across those categories, in their order; a breed alone in its category
 * gets none — it is inherited from the category.
 */
export const printableBreedLetters = (order: {
	breeds: EntryOrderBreed[];
	categories: Pick<EntryOrderCategory, 'position'>[];
}): Map<number, string | null> => {
	const letters = new Map<number, string | null>();
	let next = 0;

	[...order.categories]
		.sort((a, b) => a.position - b.position)
		.forEach((category) => {
			const breeds = breedsOfCategory(order, category.position);
			breeds.forEach((breed) => {
				if (letters.has(breed.position)) return;

				letters.set(breed.position, breeds.length > 1 ? String.fromCharCode(65 + next++) : null);
			});
		});

	return letters;
};
