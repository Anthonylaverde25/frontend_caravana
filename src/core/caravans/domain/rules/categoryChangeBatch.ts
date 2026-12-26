import { batchTypeAccepts } from '@/core/batch-types/domain/batchCategoryFit';
import type { BatchType } from '@/core/batch-types/domain/entities/BatchType';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { CategoryChangeAnimal, TargetOption } from './changeCategory';

type NewCategory = Pick<TargetOption, 'categoryId' | 'subcategoryId'>;

const takes = (batchTypes: BatchType[], batch: Batch, target: NewCategory, animal: CategoryChangeAnimal): boolean =>
	batchTypeAccepts(batchTypes, batch.batch_type_id, [
		{ categoryId: target.categoryId, subcategoryId: target.subcategoryId, sex: animal.sex }
	]);

/** The animals whose current batch does not receive the new category. */
export const animalsOutOfTheirBatch = (
	animals: CategoryChangeAnimal[],
	target: NewCategory | null,
	batches: Batch[],
	batchTypes: BatchType[]
): CategoryChangeAnimal[] => {
	if (target == null) return [];

	const batchById = new Map(batches.map((b) => [Number(b.id), b]));

	return animals.filter((animal) => {
		const batch = animal.batchId != null ? batchById.get(animal.batchId) : undefined;

		return batch != null && !takes(batchTypes, batch, target, animal);
	});
};

/** The batches of a type that names the new category and receives every animal. */
export const batchesForNewCategory = (
	animals: CategoryChangeAnimal[],
	target: NewCategory | null,
	batches: Batch[],
	batchTypes: BatchType[]
): Batch[] =>
	target == null
		? []
		: batches.filter((batch) => {
				const type = batchTypes.find((t) => t.id === batch.batch_type_id);

				return (
					Boolean(type?.accepted_categories?.length) &&
					animals.every((animal) => takes(batchTypes, batch, target, animal))
				);
			});
