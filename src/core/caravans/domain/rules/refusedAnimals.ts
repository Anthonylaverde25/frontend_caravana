/** What the server objected to in a load of several animals. */
export interface RefusedAnimals {
	byAnimal: Record<number, string[]>;
	/** What names no animal of the load. */
	general: string[];
}

/** What a refusal carries, whichever document it was sent through. */
export interface EventRefusal {
	reason: string | null;
	fieldErrors: Record<string, string[]>;
}

/**
 * Spreads a refusal over the animals. Its keys name the position of the animal in the load that was
 * sent ("caravan_ids.2", "items.3.identification"): `position` reads it and `animalAt` says whose it is.
 */
export function refusedAnimals(
	fieldErrors: Record<string, string[]>,
	position: RegExp,
	animalAt: (index: number) => number | undefined
): RefusedAnimals {
	const byAnimal: Record<number, string[]> = {};
	const general: string[] = [];

	Object.entries(fieldErrors).forEach(([key, messages]) => {
		const match = position.exec(key);
		const id = match ? animalAt(Number(match[1])) : undefined;

		if (id == null) {
			general.push(...messages);
			return;
		}

		byAnimal[id] = [...(byAnimal[id] ?? []), ...messages];
	});

	return { byAnimal, general };
}
