import type { FieldErrors } from 'react-hook-form';
import type { ExternalBatchFormInput } from '../externalBatchSchema';
import type { IndexedBreed } from './useTroopBreeds';

export const MAX_CATEGORIES = 10;
export const MAX_BREEDS = 10;

export interface BreedFieldErrors {
	breed_id?: { message?: string };
	color_id?: { message?: string };
	head_count?: { message?: string };
	male_count?: { message?: string };
}

export interface CategoryOption {
	id: number;
	name: string;
	sex?: string | null;
}

/** Letter assigned to a breed slot (A, B, C...), matching what the chute writes and ING-02 prints. */
export const letterOf = (index: number): string => String.fromCharCode(65 + index);

/** Parses an input string from a numeric cell into a number or null when blank or invalid. */
export const parseOptionalNumber = (raw: string): number | null => {
	if (raw.trim() === '') return null;

	const parsed = Number(raw);
	return Number.isNaN(parsed) ? null : parsed;
};

/** Display label for a non-calf category's fixed sex. */
export const fixedSexLabel = (sex?: string | null): string => {
	if (sex === 'M') return 'Machos';

	if (sex === 'H') return 'Hembras';

	return '—';
};

/** Live pre-submit warning when a multi-breed category declares partial or mismatched breed head counts. */
export const breedCountWarning = (lineBreeds: IndexedBreed[], lineHead: number | null): string | undefined => {
	if (lineBreeds.length < 2) return undefined;

	const counted = lineBreeds.filter(({ entry }) => entry.head_count != null);

	if (counted.length === 0) return undefined;

	if (counted.length < lineBreeds.length) return 'Completá las cabezas en todas las razas o borralas.';

	const sum = counted.reduce((total, { entry }) => total + (Number(entry.head_count) || 0), 0);

	if (lineHead != null && sum !== lineHead) return `Cabezas por raza: suman ${sum} de ${lineHead}.`;

	return undefined;
};

/** Minimum table width so the grid fits inside the 1040px dialog without scrolling and scrolls inside narrower drawers. */
export const troopGridMinWidth = (showMixedSplit: boolean, hasMultiBreed: boolean): number =>
	770 + (showMixedSplit ? 168 : 0) + (hasMultiBreed ? 88 : 0);

/** Total rendered columns, used for full-width group rows. */
export const troopGridColumnCount = (showMixedSplit: boolean, hasMultiBreed: boolean): number =>
	8 + (showMixedSplit ? 2 : 0) + (hasMultiBreed ? 1 : 0);

/** Extracts per-index breed validation errors from react-hook-form's errors object. */
export const getBreedErrorsList = (errors: FieldErrors<ExternalBatchFormInput>): (BreedFieldErrors | undefined)[] =>
	Array.isArray(errors.breeds) ? (errors.breeds as (BreedFieldErrors | undefined)[]) : [];

/** Extracts array-level root error message from a react-hook-form field array error. */
export const getArrayRootError = (fieldError: unknown): string | undefined => {
	if (!fieldError || typeof fieldError !== 'object') return undefined;

	const candidate = fieldError as { message?: string; root?: { message?: string } };
	return candidate.message ?? candidate.root?.message;
};

/** Joins non-empty messages into a single deduplicated string. */
export const joinUniqueMessages = (messages: (string | undefined)[]): string | undefined => {
	const unique = Array.from(new Set(messages.filter((msg): msg is string => Boolean(msg))));
	return unique.length > 0 ? unique.join(' · ') : undefined;
};

interface CollectTroopErrorLinesParams {
	errors: FieldErrors<ExternalBatchFormInput>;
	lineCount: number;
	hasAnySelectedCategory: boolean;
	calfIndex: number | null;
	showMixedSplit: boolean;
	breedsOf: (position: number | null) => IndexedBreed[];
	wholeTroop: IndexedBreed[];
}

/** Builds a compact, deduplicated list of visible error lines below the grid so messages are readable without hovering. */
export const collectTroopErrorLines = ({
	errors,
	lineCount,
	hasAnySelectedCategory,
	calfIndex,
	showMixedSplit,
	breedsOf,
	wholeTroop
}: CollectTroopErrorLinesParams): string[] => {
	const result: string[] = [];
	const breedErrors = getBreedErrorsList(errors);
	const sexError = errors.male_count?.message ?? errors.female_count?.message;

	const categoriesRoot = getArrayRootError(errors.categories);
	const breedsRoot = getArrayRootError(errors.breeds);

	if (categoriesRoot) result.push(categoriesRoot);

	if (breedsRoot) result.push(breedsRoot);

	if (hasAnySelectedCategory && errors.sex_composition?.message) result.push(errors.sex_composition.message);

	if (sexError && !showMixedSplit) result.push(sexError);

	for (let i = 0; i < lineCount; i++) {
		const position = i + 1;
		const lineErr = errors.categories?.[i];
		const lineBreeds = breedsOf(position);
		const firstBreed = lineBreeds[0];
		const firstBreedErr = firstBreed ? breedErrors[firstBreed.index] : undefined;

		const primaryJoined = joinUniqueMessages([
			lineErr?.category_id?.message,
			lineErr?.head_count?.message,
			calfIndex === i && showMixedSplit ? sexError : undefined,
			firstBreedErr?.breed_id?.message,
			firstBreedErr?.color_id?.message,
			firstBreedErr?.head_count?.message
		]);

		if (primaryJoined) result.push(`Fila ${position}: ${primaryJoined}`);

		for (const subBreed of lineBreeds.slice(1)) {
			const subErr = breedErrors[subBreed.index];
			const subJoined = joinUniqueMessages([
				subErr?.breed_id?.message,
				subErr?.color_id?.message,
				subErr?.head_count?.message
			]);

			if (subJoined) result.push(`Raza ${letterOf(subBreed.index)}: ${subJoined}`);
		}
	}

	for (const wtBreed of wholeTroop) {
		const wtErr = breedErrors[wtBreed.index];
		const wtJoined = joinUniqueMessages([wtErr?.breed_id?.message, wtErr?.color_id?.message]);

		if (wtJoined) result.push(`Raza ${letterOf(wtBreed.index)}: ${wtJoined}`);
	}

	return Array.from(new Set(result));
};
