import { useMemo } from 'react';
import type { ServiceOrderHold } from '@/core/birth-orders/domain/entities/ServiceOrderHold';
import { type FemaleBatchGroup, groupPregnantFemales } from '@/core/birth-orders/domain/rules/birthFemales';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';

/** Stable across renders, so the grouping is not recomputed while the holds load. */
export const NO_HOLDS = new Map<number, ServiceOrderHold>();

/** The pregnant females an order may take, by batch. `keep`: the ones of the draft being edited. */
export function usePregnantFemalesByBatch(
  caravans: Caravan[],
  committed: Map<number, string>,
  keep: number[] = [],
  heldByService: Map<number, ServiceOrderHold> = NO_HOLDS
): FemaleBatchGroup[] {
  return useMemo(() => groupPregnantFemales(caravans, committed, keep, heldByService), [caravans, committed, keep, heldByService]);
}
