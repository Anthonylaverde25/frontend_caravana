import { useCallback, useMemo } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';
import { destinationsForFemales } from '@/ui/gestation/utils/femaleDestinations';
import { bullDestinations } from '@/core/service-orders/domain/rules/bullDestinations';
import { isTerminalBatchType } from '@/core/batch-types/domain/terminalBatchTypes';
import { ServiceOrder, useServiceOrderDiagnosis, servesBatch } from '@/features/gestation/hooks/useServiceOrders';
import type { BatchOption } from './DiagnosisEntryRow';

/**
 * What a diagnosis round of an order needs around the table: the verdicts of every female, the
 * bulls and the own batches an empty female can leave to.
 */
export function useDiagnosisRoundContext(order: ServiceOrder | null) {
  const { activeCompanyId } = useCompany();
  const diagnosis = useServiceOrderDiagnosis(order?.id);
  const { data: caravans = [] } = useCaravans(activeCompanyId);
  const { data: batches = [] } = useBatches(undefined, undefined, 'own');
  const { data: batchTypes = [] } = useBatchTypes();

  const bulls = useMemo(() => {
    const ids = order?.all_male_caravan_ids?.length ? order.all_male_caravan_ids : (order?.male_caravan_ids ?? []);
    const byId = new Map(caravans.map((c) => [c.id, c.identification]));
    return ids.map((id) => ({ id, identification: byId.get(id) ?? `#${id}` }));
  }, [order, caravans]);

  const activeBullIds = useMemo(() => {
    if (!order) return [];
    if (order.male_details?.length) {
      return order.male_details.filter((d) => d.status === 'ACTIVE').map((d) => d.male_caravan_id);
    }
    return order.active_male_caravan_ids ?? order.male_caravan_ids ?? [];
  }, [order]);

  const destinations: BatchOption[] = useMemo(
    () =>
      batches
        .filter(
          (b) =>
            b.isActive() &&
            !b.provider_id &&
            !b.is_system &&
            !isTerminalBatchType(b.batch_type_code) &&
            !(order && servesBatch(order, b.id))
        )
        .map((b) => ({ id: b.id, name: b.name, batch_type_id: b.batch_type_id ?? null })),
    [batches, order]
  );

  /** The destinations that can take these females (never the Torada or a steer batch). */
  const destinationsFor = useCallback(
    (femaleIds: number[]) => destinationsForFemales(destinations, batchTypes, caravans, femaleIds),
    [destinations, batchTypes, caravans]
  );

  /** The destinations that can take these bulls, the batches that already hold bulls first. */
  const bullDestinationsFor = useCallback(
    (bullIds: number[]) => bullDestinations(destinations, batchTypes, caravans, bullIds),
    [destinations, batchTypes, caravans]
  );

  return {
    diagnosis: diagnosis.data ?? null,
    isLoading: diagnosis.isLoading,
    isError: diagnosis.isError,
    error: diagnosis.error,
    bulls,
    activeBullIds,
    destinations,
    destinationsFor,
    bullDestinationsFor,
    caravans,
  };
}
