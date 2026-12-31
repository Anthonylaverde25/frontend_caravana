import { batchTypeAccepts, sexOf } from '@/core/batch-types/domain/batchCategoryFit';
import type { BatchType } from '@/core/batch-types/domain/entities/BatchType';

/** A batch the bulls can go to when they leave a service. */
export interface BullDestination {
	id: number;
	name: string;
	/** It already holds animals of their category: the usual place to send them. */
	hasBulls: boolean;
}

interface Place {
	id: number;
	name: string;
	batch_type_id?: number | null;
}

interface Animal {
	id: number;
	batch_id: number | null;
	category_id: number | null;
	subcategory_id: number | null;
	sex: string | null;
}

/**
 * The batches that can take all these bulls, the ones that already hold bulls first. The type of
 * the batch has to receive each of them, the rule the server enforces (BullDestinationGuard); his
 * own batch always takes him back, because he never left it.
 */
export function bullDestinations(
	batches: Place[],
	batchTypes: BatchType[],
	caravans: Animal[],
	bullIds: number[]
): BullDestination[] {
	const bulls = caravans.filter((animal) => bullIds.includes(animal.id));
	const categories = new Set(bulls.map((bull) => bull.category_id).filter((id) => id !== null));
	const withBulls = new Set(
		caravans
			.filter((animal) => animal.sex === 'M' && categories.has(animal.category_id))
			.map((animal) => animal.batch_id)
	);
	// A general type names no category: it takes anyone, the reserve batch («Animales Apartados») included.
	const isGeneral = (typeId: number | null | undefined) =>
		!batchTypes.find((type) => type.id === typeId)?.accepted_categories?.length;
	const takes = (batch: Place, bull: Animal) =>
		bull.batch_id === batch.id ||
		bull.category_id === null ||
		isGeneral(batch.batch_type_id) ||
		batchTypeAccepts(batchTypes, batch.batch_type_id, [
			{
				categoryId: bull.category_id,
				subcategoryId: bull.subcategory_id,
				sex: sexOf(bull.sex)
			}
		]);

	return batches
		.filter((batch) => bulls.every((bull) => takes(batch, bull)))
		.map(({ id, name }) => ({ id, name, hasBulls: withBulls.has(id) }))
		.sort((a, b) => Number(b.hasBulls) - Number(a.hasBulls));
}
