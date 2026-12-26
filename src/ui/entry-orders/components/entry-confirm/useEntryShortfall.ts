import { useState } from 'react';
import { toast } from 'sonner';
import { type MissingCaravansFate, entryShortfallOf } from '@/core/entry-orders/domain/rules/entryShortfall';

/**
 * What a registration ("Registrar ingreso") lacks against its papers, told and settled on click:
 * - head of the DTE without caravan: a registration leaves nothing in transit, so they are loaded,
 *   or declared as not having come off the truck, with why (an incident);
 * - head bought without DTE: they come in another trip ("Registrar viaje") and the order waits for
 *   their DTE, unless the user says nothing else will come and closes it incomplete, with why.
 */
export function useEntryShortfall(received: number, dteHeads: number, bought: number) {
  const [missingFate, setMissingFate] = useState<MissingCaravansFate>('LOAD');
  const [missingReason, setMissingReason] = useState('');
  const [missingReasonError, setMissingReasonError] = useState(false);
  const [closeNow, setCloseNow] = useState(false);
  const [closeReason, setCloseReason] = useState('');
  const [closeReasonError, setCloseReasonError] = useState(false);
  const shortfall = entryShortfallOf(received, dteHeads, bought, { missingFate, missingReason, closeNow, closeReason });

  /** Marks what is missing and says whether the registration can be sent. */
  const check = (): boolean => {
    setCloseReasonError(shortfall.closeReasonMissing);
    setMissingReasonError(shortfall.missingReasonMissing);

    if (shortfall.closeReasonMissing || shortfall.missingReasonMissing) return false;

    if (shortfall.toLoad) toast.error(shortfall.toLoad);

    return shortfall.toLoad === null;
  };

  return {
    check,
    missing: {
      missing: shortfall.caravansMissing,
      fate: missingFate,
      onFate: setMissingFate,
      reason: missingReason,
      onReason: setMissingReason,
      reasonMissing: missingReasonError
    },
    /** Fewer head with DTE than bought: null when the DTE covers the purchase. */
    incomplete: shortfall.short
      ? {
          message: shortfall.message,
          closeNow,
          onCloseNow: setCloseNow,
          reason: closeReason,
          onReason: setCloseReason,
          reasonMissing: closeReasonError
        }
      : null,
    missingHeadCount: shortfall.missingHeadCount,
    missingReason: shortfall.missingReason,
    closeIncompleteReason: shortfall.closeIncompleteReason
  };
}
