import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useCompany } from '@/contexts/CompanyContext';
import { useReceiveEntryOrder } from '@/features/entry-orders/hooks/useEntryOrderMutations';
import {
  entryOrderApiError,
  entryOrderErrorMessage,
  type EntryOrder,
  type EntryOrderDte,
  type EntryOrderResult,
  type ReceivePayload,
  rowErrorsOf
} from '@/features/entry-orders/types';
import { receivedHeadsOf } from './ReceivedHeadsField';
import { type BatchKey, batchIdOfKey } from './receptionDestinations';
import { useReceptionDestination } from './useReceptionDestination';
import { useReceptionRows, type ReceptionRow } from './useReceptionRows';

/** The calendar day where the user is: the reception happened that day there, not in UTC. */
const today = (): string => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/** Where a reception is sent: "Recibir" by default, or another endpoint taking the same payload. */
export interface ReceptionSender {
  send: (payload: ReceivePayload, handlers: { onSuccess: (result: EntryOrderResult) => void; onError: (error: unknown) => void }) => void;
  isPending: boolean;
}

interface DteReceptionOptions {
  /** "Recibir y registrar caravanas": the caravans are the point, so they are always loaded. */
  withCaravansAlways?: boolean;
  /**
   * A registration ("Registrar viaje"): what already happened at the chute. Every animal that came
   * off has its caravan, and the head of the DTE without one are declared as not coming off, with
   * why: nothing stays in transit.
   */
  allTagged?: boolean;
  /** Sends the reception elsewhere ("Registrar viaje"), instead of "Recibir". */
  sender?: ReceptionSender;
}

/**
 * The reception of one DTE by hand, shared by "Recibir" (only the head that arrived, which closes
 * the DTE) and "Recibir y registrar caravanas" (a caravan per head, on a full screen: the head that
 * arrived are the caravans loaded, compared against the DTE; what is missing stays in transit
 * unless declared as not arriving): the date, the caravans, the TRI they were read from, and the
 * click that checks and sends it all. On a DTE already received by count it only identifies the
 * head left without caravan.
 *
 * Where the head go is decided here too ("Destino"): the order's distribution, or a new one that
 * becomes the order's from then on. A caravan written goes to the batch of its line and sex; the
 * head left without caravan that can go to more than one batch say how many went to each — they are
 * pending identification there. Caravans written for head already received enter with the day those
 * head arrived, so the date starts there.
 */
export function useDteReception(
  order: EntryOrder,
  dte: EntryOrderDte | null,
  onDone: () => void,
  { withCaravansAlways = false, allTagged = false, sender }: DteReceptionOptions = {}
) {
  const { activeEmployeeId } = useCompany();
  const receive = useReceiveEntryOrder();
  // An order of one sex fixes the sex of every caravan: a sex a tag line carries is kept apart.
  const rows = useReceptionRows({ asksSex: order.sex_composition === 'MIXED' });
  const defaultCompletedBy = activeEmployeeId ?? order.assignee?.id ?? null;
  const [receivedAt, setReceivedAt] = useState(today());
  const [completedByEmployeeId, setCompletedByEmployeeId] = useState<number | null>(defaultCompletedBy);
  const [heads, setHeadsValue] = useState('');
  const [note, setNote] = useState('');
  const [triNumber, setTriNumber] = useState<string | null>(null);
  const [headsError, setHeadsError] = useState<string | null>(null);
  const [headerError, setHeaderError] = useState<string | null>(null);
  const [headsByBatch, setHeadsByBatch] = useState<Record<string, string>>({});
  const [splitError, setSplitError] = useState<string | null>(null);
  /** "Recibir y registrar caravanas", head of the DTE with no caravan loaded: still on their way, or lost. */
  const [missingFate, setMissingFate] = useState<'TRANSIT' | 'NOT_ARRIVING'>('TRANSIT');
  const [missingReason, setMissingReason] = useState('');

  // A DTE with head in transit is received by count; one already received, only gets its caravans.
  const identifying = dte != null && dte.pending_count === 0 && dte.uncaravaned_count > 0;
  const destination = useReceptionDestination(order, dte, identifying);
  const expected = identifying ? (dte?.uncaravaned_count ?? 0) : (dte?.pending_count ?? 0);
  const loadsCaravans = identifying || withCaravansAlways;
  const caravans = loadsCaravans ? rows.counts.total : 0;
  // "Recibir y registrar caravanas": every head received comes with its caravan, so the head that
  // arrived are the caravans loaded — compared against the DTE, never typed again. Caravans first
  // identify head of the DTE already received without one; the rest are new head.
  const byCaravans = withCaravansAlways && !identifying;
  const newHeads = Math.max(0, caravans - (dte?.uncaravaned_count ?? 0));
  const missing = byCaravans ? Math.max(0, expected - newHeads) : 0;
  const excess = byCaravans ? Math.max(0, newHeads - expected) : 0;
  const received = byCaravans ? newHeads : receivedHeadsOf(heads);
  const isDirty = rows.counts.total > 0 || heads !== '' || note.trim() !== '' || destination.changed;
  // The caravans of a first reception go to their batch by themselves: only the head without one are split.
  const derivesFromCaravans = loadsCaravans && !identifying && (dte?.uncaravaned_count ?? 0) === 0;
  const caravanPerHead = byCaravans;
  const caravansByBatch = new Map<BatchKey, number>();
  if (derivesFromCaravans) {
    rows.rows
      .filter((row) => row.caravana.trim() !== '')
      .forEach((row) => {
        const key = destination.keyOfRow(row);
        if (key != null) caravansByBatch.set(key, (caravansByBatch.get(key) ?? 0) + 1);
      });
  }
  const headsToSplit = received == null ? null : Math.max(0, received - (derivesFromCaravans ? caravans : 0));
  const receptionBatches = identifying ? [] : destination.batches;
  // Head counted that can go to several batches are split by the person who received them ("Recibir").
  const splitBatches = !caravanPerHead && receptionBatches.length > 1 && headsToSplit !== 0 ? receptionBatches : [];
  // Received by caravan, each one already says its batch: there is no count to split.
  const sendsSplit = !byCaravans && receptionBatches.length > 1;
  // Counted, to one batch other than the plan's for this reception only: the count says where.
  const oneOffByCount = destination.oneOff && !byCaravans && !identifying && receptionBatches.length === 1 && (received ?? 0) > 0;
  const arrivalDate = identifying ? (dte?.heads_received_at ?? null) : null;

  useEffect(() => {
    if (!dte) return;
    rows.reset();
    setReceivedAt(
      dte.pending_count === 0 && dte.uncaravaned_count > 0 && dte.heads_received_at
        ? dte.heads_received_at
        : today()
    );
    setHeadsValue('');
    setNote('');
    setTriNumber(null);
    setHeadsError(null);
    setHeaderError(null);
    setHeadsByBatch({});
    setSplitError(null);
    setMissingFate('TRANSIT');
    setMissingReason('');
    setCompletedByEmployeeId(activeEmployeeId ?? order.assignee?.id ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dte?.id, activeEmployeeId, order.assignee?.id]);

  const setBatchHeads = (key: BatchKey, value: string) => {
    setHeadsByBatch((prev) => ({ ...prev, [String(key)]: value }));
    setSplitError(null);
  };

  /**
   * The split as sent — the caravans' batches plus the head without caravan as declared —, or an
   * error when the declared part does not add up. The transit batch goes without id.
   */
  const splitOf = (): { batch_id: number | null; head_count: number }[] | string => {
    const declared = splitBatches.map((b) => ({ key: b.key, head_count: Number(headsByBatch[String(b.key)] || 0) }));

    if (declared.some((p) => !Number.isInteger(p.head_count) || p.head_count < 0))
      return 'Las cabezas por lote son números enteros.';

    const sum = declared.reduce((total, p) => total + p.head_count, 0);

    if (splitBatches.length > 0 && sum !== headsToSplit)
      return derivesFromCaravans && caravans > 0
        ? `Las cabezas sin caravana por lote suman ${sum}, pero son ${headsToSplit}.`
        : `Las cabezas por lote suman ${sum}, pero llegaron ${received}.`;

    const total = new Map<BatchKey, number>(caravansByBatch);
    declared.forEach((p) => total.set(p.key, (total.get(p.key) ?? 0) + p.head_count));

    return [...total.entries()]
      .filter(([, count]) => count > 0)
      .map(([key, count]) => ({ batch_id: batchIdOfKey(key), head_count: count }));
  };

  const setHeads = (value: string) => {
    setHeadsValue(value);
    setHeadsError(null);
  };

  /** Each caravan with its batch, when the batch is chosen row by row (same order as the rows sent). */
  const withBatches = (animals: ReturnType<typeof rows.animals>) => {
    const filled = rows.rows.filter((row) => row.caravana.trim() !== '');

    return animals.map((animal, i) => ({ ...animal, ...(filled[i] ? destination.payloadOf(filled[i]) : {}) }));
  };

  /** Told on click, not by a disabled button: the theme paints a disabled button like an active one. */
  const checkBeforeSending = (): boolean => {
    const room = (received ?? 0) + (dte?.uncaravaned_count ?? 0);

    setHeaderError(null);
    setHeadsError(null);

    if (rows.counts.untagged > 0) {
      setHeaderError(`Hay ${rows.counts.untagged === 1 ? '1 renglón' : `${rows.counts.untagged} renglones`} con datos y sin caravana: escribí la caravana o borrá lo cargado.`);

      return false;
    }

    if (identifying || withCaravansAlways) {
      if (caravans === 0) {
        setHeaderError(identifying ? 'Cargá la caravana de al menos una de las cabezas recibidas.' : 'Cargá al menos una caravana, o usá "Recibir" para confirmar sólo las cabezas.');

        return false;
      }

      if (identifying) {
        if (caravans <= expected) return true;

        setHeaderError(`Hay ${expected} cabezas sin caravana: cargaste ${caravans} caravanas.`);

        return false;
      }

      // A registration leaves nothing in transit: the head missing get their caravan, or did not come off.
      if (allTagged && missing > 0 && missingFate === 'TRANSIT') {
        setHeaderError(
          `${missing === 1 ? 'Falta 1 caravana' : `Faltan ${missing} caravanas`}: cargalas, o marcá que no ${missing === 1 ? 'bajó' : 'bajaron'} y por qué.`
        );

        return false;
      }

      // By caravan: what is missing stays in transit, unless declared as not arriving — with why.
      if (missing > 0 && missingFate === 'NOT_ARRIVING' && missingReason.trim() === '') {
        setHeaderError(`Indicá por qué ${missing === 1 ? 'la cabeza que falta no va' : `las ${missing} cabezas que faltan no van`} a llegar.`);

        return false;
      }

      return true;
    }

    if (received == null) setHeadsError('Indicá cuántas cabezas llegaron.');
    else if (caravans > room)
      setHeadsError(
        `Hay ${caravans} caravanas para ${received} cabezas: no puede haber más caravanas que cabezas.`
      );
    else if (sendsSplit && received > 0 && typeof splitOf() === 'string')
      setSplitError(splitOf() as string);
    else return true;

    return false;
  };

  /** `averageOf`: the category average a caravan without weight of its own takes ("Pesos"). */
  const submit = (averageOf?: (row: ReceptionRow) => number | null) => {
    if (!dte || !checkBeforeSending()) return;

    rows.setRowErrors([]);
    const send: ReceptionSender['send'] = sender?.send ?? ((payload, handlers) => receive.mutate({ id: order.id, payload }, handlers));

    send(
      {
        method: 'MANUAL',
        // Caravans of head already received enter the day those head arrived: not editable then.
        received_at: arrivalDate ?? receivedAt,
        dte_id: dte.id,
        animals: caravans > 0 ? withBatches(rows.animals(averageOf)) : [],
        // By caravan the DTE is not closed by a count: what did not come stays in transit.
        received_head_count: identifying || byCaravans ? null : received,
        missing_head_count: byCaravans && missingFate === 'NOT_ARRIVING' ? missing : 0,
        reason: byCaravans
          ? missing > 0 && missingFate === 'NOT_ARRIVING'
            ? missingReason.trim()
            : null
          : identifying || note.trim() === ''
            ? null
            : note.trim(),
        tri_number: caravans > 0 ? triNumber : null,
        heads_by_batch:
          sendsSplit && received != null && received > 0
            ? (splitOf() as { batch_id: number | null; head_count: number }[])
            : oneOffByCount
              ? [{ batch_id: batchIdOfKey(receptionBatches[0].key), head_count: received as number }]
              : [],
        // Decided at this reception "from now on": the order's distribution. Only this reception:
        // each caravan (or the count) carries its batch and the plan stays.
        ...(destination.sendsPlan ? { destinations: destination.rules } : {}),
        destination_reason: destination.reason.trim() || null,
        completed_by_employee_id: completedByEmployeeId
      },
      {
        onSuccess: () => onDone(),
        onError: (error) => {
          const body = entryOrderApiError(error);
          const first = body?.header_errors?.[0];

          rows.setRowErrors(rowErrorsOf(body));

          if (first?.field === 'received_head_count') setHeadsError(first.message);
          else if (first?.field === 'heads_by_batch') setSplitError(first.message);
          else setHeaderError(first?.message ?? (body?.row_errors?.length ? null : (body?.message ?? null)));

          toast.error(entryOrderErrorMessage(error, 'No se pudo registrar la recepción'));
        }
      }
    );
  };

  return {
    rows,
    receivedAt,
    setReceivedAt,
    completedByEmployeeId,
    setCompletedByEmployeeId,
    minDate: dte?.dte_date ?? undefined,
    maxDate: today(),
    heads,
    setHeads,
    note,
    setNote,
    setTriNumber,
    identifying,
    expected,
    received,
    caravans,
    /** Head the caravans are counted against, and what they are. */
    caravansExpected: identifying || byCaravans ? expected + (byCaravans ? (dte?.uncaravaned_count ?? 0) : 0) : (received ?? expected) + (dte?.uncaravaned_count ?? 0),
    caravansExpectedLabel: identifying ? 'sin caravana' : allTagged ? 'del DTE' : byCaravans || received == null ? 'en tránsito' : 'recibidas',
    /** Received by caravan: the head that arrived are the caravans loaded, against the DTE. */
    byCaravans,
    /** Head of the DTE with no caravan loaded, and caravans over what the DTE declares. */
    missing,
    excess,
    missingFate,
    setMissingFate,
    missingReason,
    setMissingReason,
    headsError,
    headerError,
    splitBatches,
    headsToSplit,
    /** Some head came with their caravan: they went to their batch by themselves. */
    splitWithCaravans: derivesFromCaravans && caravans > 0,
    caravansByBatch,
    /** Caravans loaded that go elsewhere than the order's plan says. */
    deviatedCaravans: rows.rows.filter((row) => destination.plannedLotOf(row) != null).length,
    destination,
    /** "Destino" is decided only while receiving head in transit, not when identifying them. */
    decidesDestination: !identifying,
    headsByBatch,
    setBatchHeads,
    splitError,
    /** Caravans of head already received enter with the day those head arrived. */
    arrivalDate,
    isDirty,
    /** A registration: nothing of the DTE stays in transit. */
    allTagged,
    isPending: sender?.isPending ?? receive.isPending,
    submit
  };
}

export type DteReception = ReturnType<typeof useDteReception>;
