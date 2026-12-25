import { useMemo, useState } from 'react';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { matchesTraySearch } from '../../../utils/diagnosisTray';
import {
  groupQueueOrders,
  isQueueOrder,
  queuePhaseOf,
  QUEUE_STAGES,
  STAGE_OF,
  type QueueStage,
} from '../../../utils/servicesQueue';

export interface QueueFilters {
  search: string;
  batchId: number | 'ALL';
  stage: QueueStage | 'ALL';
}

/**
 * Search, batch and phase filters of the work queue. Each phase is counted over the orders
 * the search and the batch let through, so it never reads zero only because it is not selected.
 */
export function useServicesQueue(
  orders: ServiceOrder[],
  batchNameOf: (order: ServiceOrder) => string,
  initialBatchId: number | null,
  serviceType?: 'conventional' | 'insemination'
) {
  const [filters, setFilters] = useState<QueueFilters>({ search: '', batchId: initialBatchId ?? 'ALL', stage: 'ALL' });

  const activeStages = useMemo(() => {
    if (serviceType === 'conventional') {
      return QUEUE_STAGES.filter((s) => s !== 'INSEMINATING');
    }
    return QUEUE_STAGES;
  }, [serviceType]);

  const result = useMemo(() => {
    const base = orders.filter(
      (order) =>
        isQueueOrder(order) &&
        // An order serves every batch it lists (Potreros P17), not only the one it started from.
        (filters.batchId === 'ALL' ||
          (order.batches ?? []).some((b) => b.batch_id === filters.batchId)) &&
        matchesTraySearch(order, batchNameOf(order), filters.search)
    );
    const ofStage = (stage: QueueStage) => base.filter((order) => STAGE_OF[queuePhaseOf(order)] === stage);
    const stageCounts = activeStages.map((stage) => ({ stage, count: ofStage(stage).length }));
    const visible = filters.stage === 'ALL' ? base : ofStage(filters.stage);

    return {
      sections: groupQueueOrders(visible),
      stageCounts,
      allCount: base.length,
      totalCount: orders.filter(isQueueOrder).length,
    };
  }, [orders, batchNameOf, filters, activeStages]);

  return {
    filters,
    ...result,
    setSearch: (search: string) => setFilters((f) => ({ ...f, search })),
    setBatchId: (batchId: QueueFilters['batchId']) => setFilters((f) => ({ ...f, batchId })),
    setStage: (stage: QueueFilters['stage']) => setFilters((f) => ({ ...f, stage })),
    reset: () => setFilters({ search: '', batchId: 'ALL', stage: 'ALL' }),
  };
}

export type ServicesQueueModel = ReturnType<typeof useServicesQueue>;
