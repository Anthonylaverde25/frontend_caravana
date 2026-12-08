import { useMemo } from 'react';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { batchTypeAccepts, sexOf } from '@/core/batch-types/domain/batchCategoryFit';
import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import { STAY_IN_PLACE_ID } from './weaningDestinationOptions';

interface CalfDestinationFitInput {
	batches: Batch[];
	/** All the calves to one batch: the one chosen, or none yet. */
	single: boolean;
	singleBatchId: number | null;
	/** With a batch per calf, the ref of each calf's batch (`b{id}`, or the key of a batch to create). */
	refOf: (calfId: number) => string | null;
}

const batchIdOfRef = (ref: string | null): number | null => (ref && /^b-?\d+$/.test(ref) ? Number(ref.slice(1)) : null);

/**
 * Whether the batch a calf is weaned into receives a category ("Categoría nueva" offers only those).
 * A calf without a batch yet, or going to a weaning batch still to be created, takes any: a weaning
 * batch is a general type. "Quedan en su lote" checks the calf's own batch.
 *
 * It only narrows what the grid offers; the server still checks it when the weaning is registered.
 */
export function useCalfDestinationFit({ batches, single, singleBatchId, refOf }: CalfDestinationFitInput) {
	const { data: batchTypes = [] } = useBatchTypes();
	const batchById = useMemo(() => new Map(batches.map((b) => [Number(b.id), b])), [batches]);

	const batchOf = (calf: BirthHistoryRecord): Batch | null => {
		const id = single ? singleBatchId : batchIdOfRef(refOf(calf.calf_id));
		const batchId = id === STAY_IN_PLACE_ID ? calf.calf_batch_id : id;

		return batchId != null ? (batchById.get(Number(batchId)) ?? null) : null;
	};

	/** `key` is a category option key, "categoryId" or "categoryId:subcategoryId". */
	const fits = (calf: BirthHistoryRecord, key: string): boolean => {
		const batch = batchOf(calf);
		const [category, subcategory] = key.split(':');

		if (!batch || !category) return true;

		return batchTypeAccepts(batchTypes, batch.batch_type_id, [
			{ categoryId: Number(category), subcategoryId: subcategory ? Number(subcategory) : null, sex: sexOf(calf.calf_sex) }
		]);
	};

	return { fits, batchOf };
}
