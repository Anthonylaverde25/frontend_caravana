import { useEffect, useMemo, useState } from 'react';
import type { EntryOrder } from '@/features/entry-orders/types';
import type { DestinationRule, DistributionLine } from '@/core/entry-orders/domain/rules/destinationCoverage';
import { rulesOfOrder } from '@/core/entry-orders/domain/rules/orderDistribution';
import { type DestinationScope, planLabelOf, sameRules } from '@/core/entry-orders/domain/rules/planDeviation';
import { type BatchKey, TRANSIT, batchKeyOfRow } from '@/core/entry-orders/domain/rules/receptionDestinations';
import type { ReceptionRow, ReceptionTroopContext } from '@/core/entry-orders/domain/entities/ReceptionRow';

interface PlanDeviationInput {
  order: EntryOrder;
  dteId: number | null;
  identifying: boolean;
  byAnimal: boolean;
  /** The destination was touched at this reception. */
  changed: boolean;
  rules: DestinationRule[];
  lines: DistributionLine[];
  troop: ReceptionTroopContext;
  nameOf: (key: BatchKey) => string;
  keyOfRow: (row: ReceptionRow) => BatchKey | null;
  /** Puts the order's plan back in the reception. */
  restore: (planned: DestinationRule[]) => void;
}

/**
 * The reception against the order's plan in force: whether its destination says something else
 * (as a rule, or caravan by caravan), whether that applies to this reception only (the default) or
 * to what arrives after too, and why (optional). Never a block: the server records the deviation.
 */
export function usePlanDeviation({ order, dteId, identifying, byAnimal, changed, rules, lines, troop, nameOf, keyOfRow, restore }: PlanDeviationInput) {
  const [scope, setScope] = useState<DestinationScope>('ONCE');
  const [reason, setReason] = useState('');

  useEffect(() => {
    setScope('ONCE');
    setReason('');
  }, [dteId]);

  const plannedRules = useMemo(() => rulesOfOrder(order), [order]);
  /** The destination chosen here says something else than the plan (a rule, not animal by animal). */
  const planDiffers = !identifying && !byAnimal && changed && !sameRules(rules, plannedRules);

  /** Where the plan sends a caravan, when it names an own batch for it; else null. */
  const plannedKeyOfRow = (row: ReceptionRow): number | null => {
    if (identifying || plannedRules.length === 0 || row.caravana.trim() === '') return null;

    const key = batchKeyOfRow(row, troop, plannedRules);

    return key == null || key === TRANSIT ? null : key;
  };

  return {
    planDiffers,
    /** Only this reception: the caravans carry their batch and the order keeps its plan. */
    oneOff: planDiffers && scope === 'ONCE',
    /** Sent as the order's distribution: a change "from now on". */
    sendsPlan: planDiffers && scope === 'FORWARD',
    scope,
    setScope,
    reason,
    setReason,
    hasPlan: plannedRules.length > 0,
    /** The plan and what this reception does, in words, for the notice. */
    plannedLabel: planLabelOf(plannedRules, lines, nameOf, nameOf(TRANSIT)),
    currentLabel: planLabelOf(rules, lines, nameOf, nameOf(TRANSIT)),
    restorePlan: () => {
      restore(plannedRules);
      setReason('');
    },
    /** The plan's batch of a caravan that goes elsewhere (for the grid's mark), else null. */
    plannedLotOf: (row: ReceptionRow): string | null => {
      const planned = plannedKeyOfRow(row);
      const key = keyOfRow(row);

      return planned != null && key != null && key !== planned ? nameOf(planned) : null;
    }
  };
}
