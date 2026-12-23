import { Forage, ForageFamily, ForageLifeCycle } from '../entities/Forage';

export const FORAGE_FAMILY_LABEL: Record<ForageFamily, string> = {
	GRASS: 'Gramínea',
	LEGUME: 'Leguminosa',
	OTHER: 'Otra'
};

export const LIFE_CYCLE_LABEL: Record<ForageLifeCycle, string> = {
	ANNUAL: 'Anual',
	PERENNIAL: 'Perenne'
};

export const LIFE_CYCLE_HELP: Record<ForageLifeCycle, string> = {
	ANNUAL: 'Dura una temporada; hay que volver a sembrar.',
	PERENNIAL: 'Sigue al año siguiente (incluye las bianuales).'
};

const fold = (text: string) =>
	text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim();

/** Forages of one life cycle (null = both) whose common or scientific name matches the search. */
export function filterForages(forages: Forage[], query: string, lifeCycle: ForageLifeCycle | null): Forage[] {
	const term = fold(query);

	return forages.filter(
		(f) =>
			(lifeCycle === null || f.lifeCycle === lifeCycle) &&
			(!term || fold(f.name).includes(term) || fold(f.scientificName ?? '').includes(term))
	);
}
