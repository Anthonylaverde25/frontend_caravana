import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePurchaseDestinationBatches } from '@/features/batches/hooks/usePurchaseDestinationBatches';
import type { EntryOrder, EntryOrderDte, ReceivedAnimalPayload } from '@/features/entry-orders/types';
import { type DestinationRule, breedSplittable, modeOf, rulesForSameBatch, splittable } from '@/core/entry-orders/domain/rules/destinationCoverage';
import { batchNamesOfOrder, linesOfOrder, rulesOfOrder } from '@/core/entry-orders/domain/rules/orderDistribution';
import { type BatchKey, type ReceptionBatch, TRANSIT, batchKeyOfRow, receptionBatchesOf } from '@/core/entry-orders/domain/rules/receptionDestinations';
import { usePlanDeviation } from './usePlanDeviation';
import type { ReceptionRow } from '@/core/entry-orders/domain/entities/ReceptionRow';
import { troopContextOf } from '@/core/entry-orders/domain/rules/receptionRows';

export type DestinationChoice = 'SINGLE' | 'BY_CATEGORY' | 'BY_ANIMAL';

/** The whole troop to one batch is the usual case: it is the choice unless the order is distributed. */
const choiceOf = (rules: DestinationRule[], lineCount: number): DestinationChoice =>
  modeOf(rules, lineCount) === 'DISTRIBUTE' ? 'BY_CATEGORY' : 'SINGLE';

const uniqueBatchIds = (rules: DestinationRule[]): number[] => [...new Set(rules.map((r) => r.destination_batch_id))];

/**
 * Where the animals of this reception go, decided at the chute:
 *  - "Lote único": the whole troop to one batch. It becomes the order's distribution from now on.
 *  - "Por categoría": a batch per category line (and per sex, for a line of both): a rule, so it
 *    also becomes the order's distribution; each caravan goes where its line and sex say.
 *  - "Por animal": animal by animal — each caravan picks its batch among the ones of this reception,
 *    starting from what the order's distribution says, and the head without caravan are split by
 *    count. It is not a rule, so the order keeps its distribution.
 * Identifying head already received, each caravan says which of the batches its head went to.
 */
export function useReceptionDestination(order: EntryOrder, dte: EntryOrderDte | null, identifying: boolean) {
  const { batches: ownBatches } = usePurchaseDestinationBatches();
  const [rules, setRulesState] = useState<DestinationRule[]>(() => rulesOfOrder(order));
  const [changed, setChanged] = useState(false);
  const [choice, setChoiceState] = useState<DestinationChoice>(() => choiceOf(rulesOfOrder(order), order.categories.length));
  const [lots, setLots] = useState<number[]>(() => uniqueBatchIds(rulesOfOrder(order)));
  const [rowLots, setRowLots] = useState<Record<number, BatchKey>>({});

  // Each DTE opened starts from the order's distribution as it is now.
  useEffect(() => {
    const saved = rulesOfOrder(order);
    setRulesState(saved);
    setChanged(false);
    setChoiceState(choiceOf(saved, order.categories.length));
    setLots(uniqueBatchIds(saved));
    setRowLots({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dte?.id]);

  /**
   * The lines as the reception shows them: what this DTE brings (the DTE declares head, not
   * categories nor sexes: only an order of one line can tell its head here) and the purchase as a
   * reference. The sexes per field are the purchase's, not this truck's, so they are not shown.
   */
  const lines = useMemo(() => {
    const ofOrder = linesOfOrder(order);

    return ofOrder.map((line) => ({
      ...line,
      males: undefined,
      females: undefined,
      headLabel: ofOrder.length === 1 && dte ? `${dte.head_count} cab. en este DTE` : null,
      purchaseLabel: `Compra: ${line.headCount ?? '—'} cab.${
        line.males != null && line.females != null ? ` · ${line.males} machos y ${line.females} hembras` : ''
      }`
    }));
  }, [order, dte]);
  const troop = useMemo(() => troopContextOf(order), [order]);
  const savedNames = useMemo(() => batchNamesOfOrder(order), [order]);
  const transitId = order.batch?.id ?? null;
  /** The batch of "Lote único": the only one the rules send to, when they take the whole troop. */
  const singleBatchId = modeOf(rules, lines.length) === 'SAME' ? uniqueBatchIds(rules)[0] : null;
  /** Identifying: the batches the head of this DTE are pending in. */
  const pendingIds = useMemo(() => (dte?.pending_by_batch ?? []).map((p) => p.batch.id), [dte]);
  const pickLot = identifying && pendingIds.length > 1;
  /** Several lines, or one of both sexes or of several breeds: only then is "Por categoría" other than "Lote único". */
  const categorizable =
    lines.length > 1 || lines.some((line) => splittable(line, order.sex_composition) || breedSplittable(line));
  /** Only calves of both sexes, of one breed: "Por categoría" is only "Por sexo" — the males to one batch, the females to another. */
  const bySexOnly = lines.length === 1 && splittable(lines[0], order.sex_composition) && !breedSplittable(lines[0]);
  /** One line of several breeds: "Por categoría" is "Por raza" (and sex, if it has both). */
  const byBreedOnly = lines.length === 1 && breedSplittable(lines[0]);
  const effectiveChoice: DestinationChoice = choice === 'BY_CATEGORY' && !categorizable ? 'SINGLE' : choice;
  const byAnimal = !identifying && effectiveChoice === 'BY_ANIMAL';

  const nameOf = useCallback(
    (key: BatchKey): string =>
      key === TRANSIT || key === transitId
        ? (order.batch?.name ?? order.batch_name ?? `Tránsito ${order.code}`)
        : (ownBatches.find((b) => b.id === key)?.name ??
          savedNames[key] ??
          dte?.pending_by_batch.find((p) => p.batch.id === key)?.batch.name ??
          `Lote #${key}`),
    [order.batch?.name, order.batch_name, order.code, transitId, ownBatches, savedNames, dte]
  );

  /** The batch a caravan goes to, or null while its line cannot be told. */
  const keyOfRow = (row: ReceptionRow): BatchKey | null => {
    const byRule = batchKeyOfRow(row, troop, rules);

    if (pickLot) {
      const own = rowLots[row.key];
      const rule = byRule === TRANSIT ? transitId : byRule;

      return own ?? (rule != null && pendingIds.includes(rule) ? rule : pendingIds[0]);
    }

    // A row without caravan is not an animal yet.
    if (row.caravana.trim() === '') return null;

    if (byAnimal) return rowLots[row.key] ?? (byRule == null ? TRANSIT : byRule);

    return byRule;
  };

  const deviation = usePlanDeviation({
    order,
    dteId: dte?.id ?? null,
    identifying,
    byAnimal,
    changed,
    rules,
    lines,
    troop,
    nameOf,
    keyOfRow,
    restore: (planned) => {
      setRulesState(planned);
      setChanged(false);
      setChoiceState(choiceOf(planned, order.categories.length));
      setLots(uniqueBatchIds(planned));
      setRowLots({});
    }
  });
  const { oneOff } = deviation;

  /** The batches the head of this reception can go to, for the split of the head without caravan. */
  const batches: ReceptionBatch[] = useMemo(() => {
    if (!byAnimal) return receptionBatchesOf(lines, order.sex_composition, rules, nameOf);

    return [
      ...lots.map((id) => ({ key: id as BatchKey, name: nameOf(id), isTransit: false, rules: [] })),
      { key: TRANSIT, name: nameOf(TRANSIT), isTransit: true, rules: [] }
    ];
  }, [byAnimal, lines, order.sex_composition, rules, nameOf, lots]);

  const setRules = (next: DestinationRule[]) => {
    setRulesState(next);
    setChanged(true);
  };

  /**
   * Switching keeps what can be kept: a distribution to one batch becomes that "Lote único"; "Por
   * animal" starts from the batches of the rules, each caravan with the batch of its category.
   */
  const setChoice = (next: DestinationChoice) => {
    setChoiceState(next);

    if (next === 'SINGLE' && singleBatchId == null) {
      const ids = uniqueBatchIds(rules);
      setRules(ids.length === 1 ? rulesForSameBatch(lines, ids[0]) : []);
    }

    if (next === 'BY_ANIMAL') setLots((prev) => [...new Set([...prev, ...uniqueBatchIds(rules)])]);

    // "Por sexo" starts both sexes where the whole troop was going.
    if (next === 'BY_CATEGORY' && bySexOnly && rules.length === 1 && rules[0].sex_scope === 'ALL') {
      const { category_position, destination_batch_id } = rules[0];
      setRules([
        { category_position, sex_scope: 'M', destination_batch_id },
        { category_position, sex_scope: 'H', destination_batch_id }
      ]);
    }
  };

  return {
    choice: effectiveChoice,
    setChoice,
    categorizable,
    bySexOnly,
    byBreedOnly,
    /** "Por sexo": the batch of the males or the females of the only line, or of the whole line. */
    batchOfSex: (sex: 'M' | 'H'): number | null =>
      rules.find((r) => r.sex_scope === sex)?.destination_batch_id ?? rules.find((r) => r.sex_scope === 'ALL')?.destination_batch_id ?? null,
    setBatchOfSex: (sex: 'M' | 'H', batchId: number | null) => {
      const position = lines[0]?.position ?? 1;
      const other = sex === 'M' ? 'H' : 'M';
      // A rule for the whole line becomes one per sex as soon as one sex changes.
      const otherBatch = rules.find((r) => r.sex_scope === other)?.destination_batch_id ?? rules.find((r) => r.sex_scope === 'ALL')?.destination_batch_id ?? null;
      const next = [
        ...(batchId != null ? [{ category_position: position, sex_scope: sex, destination_batch_id: batchId }] : []),
        ...(otherBatch != null ? [{ category_position: position, sex_scope: other, destination_batch_id: otherBatch }] : [])
      ] as DestinationRule[];
      setRules(next);
    },
    lines,
    composition: order.sex_composition,
    rules,
    /** "Por categoría": the rules of one line, as its row sets them. */
    setLineRules: (position: number, lineRules: DestinationRule[]) =>
      setRules([...rules.filter((r) => r.category_position !== position), ...lineRules]),
    changed: changed && !byAnimal,
    ...deviation,
    batches,
    ownBatches,
    savedNames,
    nameOf,
    singleBatchId,
    /** "Lote único": the whole troop to this batch, or to the transit batch when cleared. */
    pickSingle: (batchId: number | null) => setRules(rulesForSameBatch(lines, batchId)),
    /** "Distribuir": the batches of this reception. */
    lots,
    addLot: (batchId: number | null) => batchId != null && setLots((prev) => (prev.includes(batchId) ? prev : [...prev, batchId])),
    removeLot: (batchId: number) => {
      setLots((prev) => prev.filter((id) => id !== batchId));
      setRowLots((prev) => Object.fromEntries(Object.entries(prev).filter(([, key]) => key !== batchId)));
    },
    keyOfRow,
    byAnimal,
    /** The lot column is chosen row by row: distributing, or identifying head pending in several batches. */
    rowsPickLot: byAnimal || pickLot,
    /** The lots a caravan can take. */
    lotOptions: (byAnimal ? [...lots, TRANSIT] : pendingIds).map((key) => ({ value: String(key), label: nameOf(key) })),
    setRowLot: (row: ReceptionRow, value: string) =>
      setRowLots((prev) => {
        const next = { ...prev };

        if (value === '') delete next[row.key];
        else next[row.key] = value === TRANSIT ? TRANSIT : Number(value);

        return next;
      }),
    /** "Tránsito → X": the caravans still going to the transit batch, to one batch. */
    assignTransitRows: (rowsList: ReceptionRow[], batchId: number) =>
      setRowLots((prev) => {
        const next = { ...prev };
        rowsList.filter((row) => row.caravana.trim() !== '' && keyOfRow(row) === TRANSIT).forEach((row) => (next[row.key] = batchId));

        return next;
      }),
    /** What each caravan sends about its batch: when chosen row by row, or for this reception only. */
    payloadOf: (row: ReceptionRow): Pick<ReceivedAnimalPayload, 'batch_id' | 'to_transit'> => {
      if (!byAnimal && !pickLot && !oneOff) return {};

      const key = keyOfRow(row);

      return key === TRANSIT ? { to_transit: true } : key != null ? { batch_id: key } : {};
    },
    /** What the reception sends the troop to, in a few words, for the strip over it. */
    summary: byAnimal
      ? lots.length === 0
        ? 'Por animal: elegí los lotes'
        : `${lots.length} ${lots.length === 1 ? 'lote' : 'lotes'} por animal`
      : rules.length === 0
        ? `${nameOf(TRANSIT)} (tránsito)`
        : singleBatchId != null
          ? nameOf(singleBatchId)
          : (() => {
              const n = uniqueBatchIds(rules).length;

              return `${n} ${n === 1 ? 'lote' : 'lotes'} ${bySexOnly ? 'por sexo' : byBreedOnly ? 'por raza' : 'por categoría'}`;
            })(),
    /** The name of the batch a caravan goes to, for the grid. */
    lotOf: (row: ReceptionRow): string | null => {
      const key = keyOfRow(row);

      return key == null ? null : nameOf(key);
    }
  };
}

export type ReceptionDestination = ReturnType<typeof useReceptionDestination>;
