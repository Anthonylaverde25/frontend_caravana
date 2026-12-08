import { useEffect, useMemo, useState } from 'react';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { batchTypeAccepts } from '@/core/batch-types/domain/batchCategoryFit';
import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';
import { useOwnActiveBatches } from '@/features/batches/hooks/useOwnActiveBatches';
import type { CategoryChangeAnimal, TargetOption } from './changeCategory';

/** "stay": the animals keep their batch, out of its type (a pending until they are moved). */
export type BatchChoice = number | 'stay' | null;

/**
 * Where the animals go when their batch no longer receives the new category: a novillito that
 * becomes novillo is offered the batches of "Novillos de Recría". The field shows only when some
 * animal's batch does not receive the new category, and it always starts empty: moving animals is the
 * operator's decision, even with a single batch that would receive them. The server checks the batch
 * again (BatchEntryGuard).
 */
export function useCategoryChangeBatch(animals: CategoryChangeAnimal[], target: TargetOption | null) {
	const { data: batchTypes = [] } = useBatchTypes();
	const { batches } = useOwnActiveBatches();
	const [choice, setChoice] = useState<BatchChoice>(null);
	const [error, setError] = useState<string | null>(null);

	const batchById = useMemo(() => new Map(batches.map((b) => [Number(b.id), b])), [batches]);

	const takes = (batch: Batch, animal: CategoryChangeAnimal): boolean =>
		target != null &&
		batchTypeAccepts(batchTypes, batch.batch_type_id, [
			{ categoryId: target.categoryId, subcategoryId: target.subcategoryId, sex: animal.sex }
		]);

	/** The animals whose current batch does not receive the new category. */
	const misfits = useMemo(
		() =>
			target == null
				? []
				: animals.filter((a) => {
						const batch = a.batchId != null ? batchById.get(a.batchId) : undefined;

						return batch != null && !takes(batch, a);
					}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[animals, target, batchById, batchTypes]
	);

	/** Own active batches of a type that names the category and receives every animal. */
	const candidates = useMemo(
		() =>
			misfits.length === 0
				? []
				: batches.filter((b) => {
						const type = batchTypes.find((t) => t.id === b.batch_type_id);

						return Boolean(type?.accepted_categories?.length) && animals.every((a) => takes(b, a));
					}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[misfits, batches, batchTypes, animals]
	);

	// A new category resets the choice, never to a batch the operator did not pick.
	useEffect(() => {
		setError(null);
		setChoice(null);
	}, [target?.key]);

	const currentBatch = misfits[0]?.batchId != null ? (batchById.get(misfits[0].batchId) ?? null) : null;
	const currentTypeName = batchTypes.find((t) => t.id === currentBatch?.batch_type_id)?.name ?? null;

	/** The batch to send, or false when a choice is missing (the error is set). */
	const resolve = (): number | null | false => {
		if (misfits.length === 0 || choice === 'stay') return null;

		if (choice == null) {
			setError('Elegí a qué lote pasan, o dejalos en su lote.');
			return false;
		}

		return choice;
	};

	return {
		needed: misfits.length > 0,
		misfits,
		candidates,
		currentBatch,
		currentTypeName,
		choice,
		error,
		choose: (value: BatchChoice) => {
			setChoice(value);
			setError(null);
		},
		resolve
	};
}

export type CategoryChangeBatchState = ReturnType<typeof useCategoryChangeBatch>;
