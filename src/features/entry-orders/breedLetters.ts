import type { EntryOrderBreed, EntryOrderCategory } from './types';

/**
 * The breeds of a category line: the ones declared for it, or the ones declared for the whole troop
 * (without category), which every line without its own may be of.
 */
export const breedsOfCategory = (
	order: { breeds: EntryOrderBreed[]; categories: Pick<EntryOrderCategory, 'position'>[] },
	position: number
): EntryOrderBreed[] => {
	const own = order.breeds.filter((breed) => breed.category_position === position);

	if (own.length > 0) return own;

	// A breed without category is the whole troop's (as the server reads it): every line without a
	// breed of its own takes it, not only the first.
	return order.breeds.filter((breed) => breed.category_position == null);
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
