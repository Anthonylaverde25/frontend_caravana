import type { BreedComposition, BreedSource } from '@/core/breeds/domain/entities/Breed';

/** "93,75 %", "75 %", "96,88 %". */
export const formatBreedPercent = (percent: number): string =>
	`${percent.toLocaleString('es-AR', { maximumFractionDigits: 2 })} %`;

const SOURCE_LABELS: Record<BreedSource, string> = {
	declared: 'Declarada',
	calculated: 'Calculada por sus padres',
	manual: 'Elegida a mano'
};

/** Where the breed comes from, in the rancher's words. */
export const breedSourceLabel = (breed: Pick<BreedComposition, 'breed_source' | 'by_threshold'>): string | null => {
	if (!breed.breed_source) return null;

	const label = SOURCE_LABELS[breed.breed_source];

	return breed.by_threshold ? `${label} · pura por umbral de la empresa` : label;
};

/** One line per breed, with its fraction: "75 % Angus (3/4)". */
export const breedShareLines = (breed: Pick<BreedComposition, 'shares'>): string[] =>
	breed.shares.map((s) => `${formatBreedPercent(s.percent)} ${s.breed_name} (${s.fraction})`);
