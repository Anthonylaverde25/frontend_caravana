import type { AnimalCategory, AnimalSubcategory } from '@/core/categories/domain/entities/AnimalCategory';
import { categoryLabel, categoryOptions, optionKey } from '@/core/categories/domain/rules/categoryLabels';
import type {
	CaravanCategoryOptions,
	ChangeCaravanCategoryPayload,
	ManualCategoryChangeCause
} from '../entities/CategoryChangeRequest';
import { type EventRefusal, refusedAnimals, type RefusedAnimals } from './refusedAnimals';

/** An animal whose category is being changed, from the table row or the caravan record. */
export interface CategoryChangeAnimal {
	id: number;
	label: string;
	sex: 'M' | 'H' | null;
	categoryName: string | null;
	subcategoryName: string | null;
	/** The batch the animal is in today: whether its type still receives the new category. */
	batchId: number | null;
}

/** One value of the "Nueva categoría" select: a category, or a category with one subcategory. */
export interface TargetOption {
	key: string;
	categoryId: number;
	subcategoryId: number | null;
	label: string;
	group: string;
	isCurrent: boolean;
	/** Only as a load correction (one animal: the backend says so). */
	requiresCorrection: boolean;
	/** Why it cannot be chosen at all (one animal). */
	refusedReason: string | null;
	/** Why the decision is refused: shown when a correction is needed. */
	reason: string | null;
}

/** The fields a table row (CaravanSummary) or a caravan record (Caravan) share for this dialog. */
interface CaravanLike {
	id?: number | null;
	identification?: string | null;
	label?: string | null;
	sex?: 'M' | 'H' | null;
	category?: string | null;
	category_name?: string | null;
	subcategory_name?: string | null;
	batch_id?: number | null;
}

export const toChangeAnimal = (caravan: CaravanLike): CategoryChangeAnimal => ({
	id: Number(caravan.id),
	label: caravan.identification || caravan.label || `#${caravan.id}`,
	sex: caravan.sex ?? null,
	categoryName: caravan.category_name ?? caravan.category ?? null,
	subcategoryName: caravan.subcategory_name ?? null,
	batchId: caravan.batch_id != null ? Number(caravan.batch_id) : null
});

export const today = (): string => new Date().toISOString().slice(0, 10);

export const pairLabel = (name: string | null, subcategory: string | null): string =>
	name ? (subcategory ? `${name} / ${subcategory}` : name) : 'Sin categoría';

/** One animal: what the backend allows it, cause by cause. */
export function optionsForOne(data: CaravanCategoryOptions): TargetOption[] {
	return data.options.flatMap((option) => {
		const refusedReason = option.allowed_as.length === 0 ? option.reason : null;
		const base = {
			categoryId: option.category_id,
			group: option.name,
			requiresCorrection: option.requires_correction,
			refusedReason,
			reason: option.reason
		};
		// Only the names are read: the same short label as the rest of the app ("Vaca / Rodeo General").
		const category = { name: option.name } as AnimalCategory;

		return [
			{
				...base,
				key: optionKey(option.category_id, null),
				subcategoryId: null,
				label: option.name,
				isCurrent: option.is_current && data.subcategory_id === null
			},
			...option.subcategories.map((sub) => ({
				...base,
				key: optionKey(option.category_id, sub.id),
				subcategoryId: sub.id,
				label: categoryLabel(category, { name: sub.name } as AnimalSubcategory),
				isCurrent: option.is_current && data.subcategory_id === sub.id
			}))
		];
	});
}

/** Several animals: the catalog for their sex (all of it if mixed); the backend checks each one. */
export function optionsForMany(categories: AnimalCategory[], animals: CategoryChangeAnimal[]): TargetOption[] {
	const sexes = new Set(animals.map((a) => a.sex));
	const sex = sexes.size === 1 ? [...sexes][0] : null;

	return categoryOptions(categories, sex).map((option) => ({
		key: option.key,
		categoryId: option.categoryId,
		subcategoryId: option.subcategoryId,
		label: option.label,
		group: option.group,
		isCurrent: false,
		requiresCorrection: false,
		refusedReason: null,
		reason: null
	}));
}

export function buildPayload(
	animals: CategoryChangeAnimal[],
	target: TargetOption,
	cause: ManualCategoryChangeCause,
	occurredOn: string,
	notes: string,
	targetBatchId: number | null = null
): ChangeCaravanCategoryPayload {
	return {
		caravan_ids: animals.map((a) => a.id),
		category_id: target.categoryId,
		subcategory_id: target.subcategoryId,
		cause,
		occurred_on: occurredOn,
		notes: notes.trim() || null,
		target_batch_id: targetBatchId
	};
}

/**
 * What the server objected to: on each animal of the grid, and what is said above it. In a selection
 * the ones that cannot take the category are counted; with one animal its reason is said as it came.
 */
export function categoryChangeRefusal(
	refusal: EventRefusal,
	sent: ChangeCaravanCategoryPayload,
	targetLabel: string
): RefusedAnimals {
	const { byAnimal, general } = refusedAnimals(
		refusal.fieldErrors,
		/^caravan_ids\.(\d+)$/,
		(index) => sent.caravan_ids[index]
	);
	const refused = Object.keys(byAnimal).length;

	if (general.length > 0) return { byAnimal, general };

	if (refused > 0 && sent.caravan_ids.length > 1) {
		const who = `${refused} ${refused === 1 ? 'animal no puede' : 'animales no pueden'}`;

		return {
			byAnimal,
			general: [`${who} pasar a ${targetLabel}. Quitalos de la selección o elegí otra categoría.`]
		};
	}

	return { byAnimal, general: [refusal.reason ?? 'No se pudo cambiar la categoría.'] };
}
