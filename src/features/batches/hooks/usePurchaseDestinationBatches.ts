import { useMemo } from 'react';
import { useOwnActiveBatches } from './useOwnActiveBatches';

/** Batch types a purchase never goes to: the death and exit batches, and the reserve of set-apart animals. */
const ADMINISTRATIVE_TYPES = new Set(['INTERNAL_DEATH', 'INTERNAL_EXIT', 'RESERVE']);

/**
 * The own batches a purchase can be sent to: active, not of a provider and productive. The server
 * refuses the administrative ones too (DESTINATION_NOT_PRODUCTIVE).
 */
export function usePurchaseDestinationBatches() {
  const query = useOwnActiveBatches();
  const batches = useMemo(
    () => query.batches.filter((b) => !ADMINISTRATIVE_TYPES.has(b.batch_type_code ?? '')),
    [query.batches]
  );

  return { ...query, batches };
}
