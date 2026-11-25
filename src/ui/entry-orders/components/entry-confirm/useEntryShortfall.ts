import { useState } from 'react';
import { toast } from 'sonner';
import type { MissingCaravansFate } from './MissingCaravansPanel';

const heads = (n: number) => (n === 1 ? '1 cabeza' : `${n} cabezas`);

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
  const [closeReasonMissing, setCloseReasonMissing] = useState(false);

  const caravansMissing = received > 0 ? Math.max(0, dteHeads - received) : 0;
  const didNotCome = missingFate === 'DID_NOT_COME' && caravansMissing > 0;
  const short = received > 0 && dteHeads < bought;

  /** Marks what is missing and says whether the registration can be sent. */
  const check = (): boolean => {
    const closeReasonOk = !(short && closeNow) || closeReason.trim().length >= 3;
    const missingReasonOk = !didNotCome || missingReason.trim().length >= 3;

    setCloseReasonMissing(!closeReasonOk);
    setMissingReasonError(!missingReasonOk);
    if (!closeReasonOk || !missingReasonOk) return false;

    if (caravansMissing > 0 && missingFate === 'LOAD') {
      const one = caravansMissing === 1;
      toast.error(`${one ? 'Falta 1 caravana' : `Faltan ${caravansMissing} caravanas`} del DTE: cargalas, o marcá que no ${one ? 'bajó' : 'bajaron'} y por qué.`);

      return false;
    }

    return true;
  };

  return {
    check,
    missing: {
      missing: caravansMissing,
      fate: missingFate,
      onFate: setMissingFate,
      reason: missingReason,
      onReason: setMissingReason,
      reasonMissing: missingReasonError
    },
    /** Fewer head with DTE than bought: null when the DTE covers the purchase. */
    incomplete: short
      ? {
          message: `El DTE declara ${dteHeads} de ${bought} cabezas compradas: la orden queda "En espera de DTE" por ${heads(bought - dteHeads)}, que llegan en otro viaje.`,
          closeNow,
          onCloseNow: setCloseNow,
          reason: closeReason,
          onReason: setCloseReason,
          reasonMissing: closeReasonMissing
        }
      : null,
    /** What the registration sends about it. */
    missingHeadCount: didNotCome ? caravansMissing : 0,
    missingReason: didNotCome ? missingReason.trim() : null,
    closeIncompleteReason: short && closeNow ? closeReason.trim() || null : null
  };
}
