import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useCompany } from '@/contexts/CompanyContext';
import type { ReceivePayload } from '@/core/entry-orders/domain/entities/EntryOrderPayloads';
import type { ReceptionRow } from '@/core/entry-orders/domain/entities/ReceptionRow';
import type { EntryOrderRejectedError } from '@/core/entry-orders/domain/errors/EntryOrderErrors';
import type { BatchKey } from '@/core/entry-orders/domain/rules/receptionDestinations';
import {
  type MissingFate,
  type ReceptionMode,
  arrivalDateOf,
  caravansByBatchOf,
  receptionHeadsOf,
  splitBatchesOf
} from '@/core/entry-orders/domain/rules/receptionHeads';
import { type AverageOfRow, taggedRows } from '@/core/entry-orders/domain/rules/receptionRows';
import { type WrittenReception, receivePayloadOf, receptionProblemOf } from '@/core/entry-orders/domain/rules/receptionSend';
import { useReceiveEntryOrder } from '@/features/entry-orders/hooks/useEntryOrderMutations';
import type { EntryOrder, EntryOrderDte, EntryOrderResult } from '@/features/entry-orders/types';
import { useReceptionDestination } from './useReceptionDestination';
import { useReceptionRows } from './useReceptionRows';

/** The calendar day where the user is: the reception happened that day there, not in UTC. */
const today = (): string => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/** Where a reception is sent: "Recibir" by default, or another endpoint taking the same payload. */
export interface ReceptionSender {
  send: (
    payload: ReceivePayload,
    handlers: { onSuccess: (result: EntryOrderResult) => void; onError: (error: EntryOrderRejectedError) => void }
  ) => void;
  isPending: boolean;
}

interface DteReceptionOptions extends Partial<ReceptionMode> {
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
  const [headsWritten, setHeadsWritten] = useState('');
  const [note, setNote] = useState('');
  const [triNumber, setTriNumber] = useState<string | null>(null);
  const [headsError, setHeadsError] = useState<string | null>(null);
  const [headerError, setHeaderError] = useState<string | null>(null);
  const [headsByBatch, setHeadsByBatch] = useState<Record<string, string>>({});
  const [splitError, setSplitError] = useState<string | null>(null);
  /** "Recibir y registrar caravanas", head of the DTE with no caravan loaded: still on their way, or lost. */
  const [missingFate, setMissingFate] = useState<MissingFate>('TRANSIT');
  const [missingReason, setMissingReason] = useState('');

  const heads = receptionHeadsOf(dte, { withCaravansAlways, allTagged }, rows.counts.total, headsWritten);
  const { identifying } = heads;
  const destination = useReceptionDestination(order, dte, identifying);
  const arrivalDate = arrivalDateOf(dte);

  useEffect(() => {
    if (!dte) return;
    rows.reset();
    setReceivedAt(arrivalDateOf(dte) || today());
    setHeadsWritten('');
    setNote('');
    setTriNumber(null);
    setHeadsError(null);
    setHeaderError(null);
    setHeadsByBatch({});
    setSplitError(null);
    setMissingFate('TRANSIT');
    setMissingReason('');
    setCompletedByEmployeeId(defaultCompletedBy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dte?.id, activeEmployeeId, order.assignee?.id]);

  const setBatchHeads = (key: BatchKey, value: string) => {
    setHeadsByBatch((prev) => ({ ...prev, [String(key)]: value }));
    setSplitError(null);
  };

  const setHeads = (value: string) => {
    setHeadsWritten(value);
    setHeadsError(null);
  };

  /** Each caravan with its batch, when the batch is chosen row by row (same order as the rows sent). */
  const withBatches = (averageOf?: AverageOfRow) => {
    const tagged = taggedRows(rows.rows);

    return rows.animals(averageOf).map((animal, i) => ({ ...animal, ...destination.payloadOf(tagged[i]) }));
  };

  /** Told on click, not by a disabled button: the theme paints a disabled button like an active one. */
  const checkBeforeSending = (reception: WrittenReception): boolean => {
    const problem = receptionProblemOf(reception);

    setHeaderError(problem?.at === 'header' ? problem.message : null);
    setHeadsError(problem?.at === 'heads' ? problem.message : null);

    if (problem?.at === 'split') setSplitError(problem.message);

    return problem === null;
  };

  /** A refusal goes beside the field it names; what names none, over the button. */
  const showRefusal = ({ headers: [first], rows: refused, cells, reason, summary }: EntryOrderRejectedError) => {
    rows.setRowErrors(cells);

    if (first?.field === 'received_head_count') setHeadsError(first.message);
    else if (first?.field === 'heads_by_batch') setSplitError(first.message);
    else setHeaderError(first?.message ?? (refused.length > 0 ? null : summary));

    toast.error(reason ?? 'No se pudo registrar la recepción');
  };

  /** `averageOf`: the category average a caravan without weight of its own takes ("Pesos"). */
  const submit = (averageOf?: AverageOfRow) => {
    if (!dte) return;

    const reception: WrittenReception = {
      dteId: dte.id,
      // Caravans of head already received enter the day those head arrived: not editable then.
      receivedAt: arrivalDate ?? receivedAt,
      heads,
      untagged: rows.counts.untagged,
      allTagged,
      missingFate,
      missingReason,
      note,
      triNumber,
      batches: destination.batches,
      headsByBatch,
      completedByEmployeeId
    };

    if (!checkBeforeSending(reception)) return;

    rows.setRowErrors([]);
    const animals = heads.caravans > 0 ? withBatches(averageOf) : [];
    const send: ReceptionSender['send'] = sender?.send ?? ((payload, handlers) => receive.mutate({ id: order.id, payload }, handlers));

    send(receivePayloadOf(reception, animals, destination), { onSuccess: () => onDone(), onError: showRefusal });
  };

  const isPlanned = (row: ReceptionRow) => destination.plannedLotOf(row) == null;

  return {
    ...heads,
    rows,
    receivedAt,
    setReceivedAt,
    completedByEmployeeId,
    setCompletedByEmployeeId,
    minDate: dte?.dte_date ?? undefined,
    maxDate: today(),
    heads: headsWritten,
    setHeads,
    note,
    setNote,
    setTriNumber,
    missingFate,
    setMissingFate,
    missingReason,
    setMissingReason,
    headsError,
    headerError,
    /** Head counted that can go to several batches are split by the person who received them ("Recibir"). */
    splitBatches: splitBatchesOf(heads, destination.batches),
    caravansByBatch: caravansByBatchOf(dte, heads, taggedRows(rows.rows).map(destination.keyOfRow)),
    /** Caravans loaded that go elsewhere than the order's plan says. */
    deviatedCaravans: rows.rows.filter((row) => !isPlanned(row)).length,
    destination,
    /** "Destino" is decided only while receiving head in transit, not when identifying them. */
    decidesDestination: !identifying,
    headsByBatch,
    setBatchHeads,
    splitError,
    /** Caravans of head already received enter with the day those head arrived. */
    arrivalDate,
    isDirty: rows.counts.total > 0 || headsWritten !== '' || note.trim() !== '' || destination.changed,
    /** A registration: nothing of the DTE stays in transit. */
    allTagged,
    isPending: sender?.isPending ?? receive.isPending,
    submit
  };
}

export type DteReception = ReturnType<typeof useDteReception>;
