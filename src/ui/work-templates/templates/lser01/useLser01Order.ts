import { useMemo } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { servedBatchIds, useServiceOrder, useServiceOrders, type ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { useServiceStartReview } from '@/features/gestation/hooks/useServiceStartReview';

export interface Lser01SheetBatch {
  id: number;
  name: string;
}

export interface Lser01SheetFemale {
  id: number;
  tag: string;
  batchId: number;
}

export interface Lser01OrderSheet {
  /** Planned natural services: the only orders an LSER-01 sheet can start. */
  plannedOrders: ServiceOrder[];
  order: ServiceOrder | null;
  batches: Lser01SheetBatch[];
  paddock: { id: number; name: string } | null;
  bullTags: string[];
  /** Empty, breeding females of the served batches, grouped by batch in the order's order. */
  females: Lser01SheetFemale[];
  isLoading: boolean;
}

const today = () => new Date().toISOString().slice(0, 10);

export const isPlannedNatural = (order: Pick<ServiceOrder, 'status' | 'service_method'>): boolean =>
  order.status === 'PLANNED' && order.service_method !== 'AI';

/**
 * Everything an LSER-01 sheet prints, read from its planned order: the served batches, the paddock
 * (the planned one, or where the batch is when none was planned), the bulls and the females.
 */
export function useLser01Order(orderId: number | null): Lser01OrderSheet {
  const { activeCompanyId } = useCompany();
  const { data: orders = [], isLoading: isLoadingOrders } = useServiceOrders();
  const { data: fetched = null, isLoading: isLoadingOrder } = useServiceOrder(orderId);
  const order = fetched && isPlannedNatural(fetched) ? fetched : null;
  const { data: caravans = [], isLoading: isLoadingCaravans } = useCaravans(order ? activeCompanyId : null, 'own');
  const { data: review } = useServiceStartReview({
    serviceOrderId: order?.id,
    startDate: today(),
    place: { mode: 'WHERE_BATCH_IS' },
    enabled: Boolean(order),
  });

  const plannedOrders = useMemo(() => orders.filter(isPlannedNatural), [orders]);

  const batches = useMemo<Lser01SheetBatch[]>(() => {
    if (!order) return [];
    const names = new Map((order.batches ?? []).map((b) => [b.batch_id, b.batch_name]));
    return servedBatchIds(order).map((id) => ({
      id,
      name: names.get(id) ?? (id === order.batch_id ? order.batch_name : null) ?? `Lote ${id}`,
    }));
  }, [order]);

  const { bullTags, females } = useMemo(() => {
    if (!order) return { bullTags: [] as string[], females: [] as Lser01SheetFemale[] };
    const tagOf = new Map(caravans.map((c) => [c.id, String(c.identification)]));
    const position = new Map(batches.map((b, index) => [b.id, index]));
    const rows = caravans
      .filter(
        (c) =>
          c.batch_id != null &&
          position.has(c.batch_id) &&
          c.sex === 'H' &&
          !c.active_gestation &&
          c.is_reproductive_category !== false
      )
      .map((c) => ({ id: c.id, tag: String(c.identification), batchId: c.batch_id as number }))
      .sort((a, b) => position.get(a.batchId)! - position.get(b.batchId)! || a.tag.localeCompare(b.tag));
    return {
      bullTags: order.male_caravan_ids.map((id) => tagOf.get(id) ?? `#${id}`),
      females: rows,
    };
  }, [order, caravans, batches]);

  return {
    plannedOrders,
    order,
    batches,
    paddock: review?.place?.paddock ?? null,
    bullTags,
    females,
    isLoading: isLoadingOrders || (orderId != null && (isLoadingOrder || isLoadingCaravans)),
  };
}
