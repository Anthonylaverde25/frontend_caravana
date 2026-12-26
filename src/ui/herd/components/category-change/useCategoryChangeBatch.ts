import { useEffect, useMemo, useState } from 'react';
import { animalsOutOfTheirBatch, batchesForNewCategory } from '@/core/caravans/domain/rules/categoryChangeBatch';
import type { CategoryChangeAnimal, TargetOption } from '@/core/caravans/domain/rules/changeCategory';
import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';
import { useOwnActiveBatches } from '@/features/batches/hooks/useOwnActiveBatches';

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

	const misfits = useMemo(
		() => animalsOutOfTheirBatch(animals, target, batches, batchTypes),
		[animals, target, batches, batchTypes]
	);
	const candidates = useMemo(
		() => (misfits.length === 0 ? [] : batchesForNewCategory(animals, target, batches, batchTypes)),
		[misfits, animals, target, batches, batchTypes]
	);

	// A new category resets the choice, never to a batch the operator did not pick.
	useEffect(() => {
		setError(null);
		setChoice(null);
	}, [target?.key]);

	const currentBatch = batches.find((b) => Number(b.id) === misfits[0]?.batchId) ?? null;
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
