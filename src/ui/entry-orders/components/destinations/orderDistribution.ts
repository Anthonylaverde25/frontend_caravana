import type { EntryOrderSummary } from '@/features/entry-orders/types';
import type { DestinationRule, DistributionLine } from '@/ui/batches/components/external/destination/coverage';

/**
 * The category lines of a saved order, as the distribution needs them. The calves' line (the only
 * one of both sexes) carries how many males and females the purchase declared, when it did: the
 * troop's males and females minus those of the lines of one sex.
 */
export const linesOfOrder = (order: EntryOrderSummary): DistributionLine[] => {
  const headOf = (sex: string) => order.categories.filter((c) => c.sex === sex).reduce((sum, c) => sum + (c.head_count ?? 0), 0);
  const both = order.categories.filter((c) => c.sex === 'BOTH');
  const declared = order.sex_composition === 'MIXED' && order.male_count != null && order.female_count != null && both.length === 1;

  return order.categories.map((c) => ({
    position: c.position,
    categoryName: c.name ?? `Categoría ${c.position}`,
    categorySex: c.sex,
    headCount: c.head_count,
    ...(c.sex === 'BOTH' && declared
      ? { males: (order.male_count as number) - headOf('M'), females: (order.female_count as number) - headOf('H') }
      : {})
  }));
};

export const rulesOfOrder = (order: EntryOrderSummary): DestinationRule[] =>
  order.destinations.map((d) => ({
    category_position: d.category_position,
    sex_scope: d.sex_scope,
    destination_batch_id: d.batch.id
  }));

/** The names of the batches the order already sends animals to: one may be closed since. */
export const batchNamesOfOrder = (order: EntryOrderSummary): Record<number, string> =>
  Object.fromEntries(order.destinations.filter((d) => d.batch.name).map((d) => [d.batch.id, d.batch.name as string]));
