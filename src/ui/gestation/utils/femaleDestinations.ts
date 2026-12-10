import type { BatchType } from '@/core/batch-types/domain/entities/BatchType';
import { batchTypeAccepts, sexOf } from '@/core/batch-types/domain/batchCategoryFit';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';

/** A batch a female may be sent to, with the type that decides what it receives. */
export interface DestinationBatch {
  id: number;
  name: string;
  batch_type_id?: number | null;
}

/**
 * The batches that can take these females: their type receives every one of them (the rule the
 * backend enforces in BatchEntryGuard) and they are not a males-only batch today (a Torada or a
 * steer batch is a general type, so only its animals tell). An empty batch is always offered. It
 * only narrows what the screen offers: the server still decides.
 */
export function destinationsForFemales<T extends DestinationBatch>(
  batches: T[],
  batchTypes: BatchType[],
  caravans: Caravan[],
  femaleIds: number[]
): T[] {
  const ids = new Set(femaleIds);
  const pairs = caravans
    .filter((c) => ids.has(c.id) && c.category_id != null)
    .map((c) => ({ categoryId: c.category_id as number, subcategoryId: c.subcategory_id, sex: sexOf(c.sex) }));

  const sexesByBatch = new Map<number, Set<string>>();
  caravans.forEach((c) => {
    if (c.batch_id == null) return;
    const sexes = sexesByBatch.get(c.batch_id) ?? new Set<string>();
    sexes.add(c.sex ?? '?');
    sexesByBatch.set(c.batch_id, sexes);
  });

  return batches.filter((batch) => {
    const sexes = sexesByBatch.get(batch.id);
    const malesOnly = sexes !== undefined && sexes.size === 1 && sexes.has('M');
    return !malesOnly && batchTypeAccepts(batchTypes, batch.batch_type_id, pairs);
  });
}
