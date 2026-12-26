import { useMemo, useState } from 'react';
import type { ReceptionRow, ReceptionTroopContext } from '@/core/entry-orders/domain/entities/ReceptionRow';
import { type WeighingChoice, averageWritten, weightGroupOfRow, weightGroupsOf } from '@/core/entry-orders/domain/rules/categoryWeights';

/**
 * How the animals of a registered entry are weighed: one by one, in the grid's weight column, or
 * with one average per category and sex. The averages are kept apart and only given, when sending,
 * to the caravans with no weight of their own — so a caravan written later, or a sex changed, still
 * takes the right one — and they are sent as averages, never as weighings of the animal.
 */
export function useCategoryWeights(troop: ReceptionTroopContext) {
  const [choice, setChoice] = useState<WeighingChoice>('INDIVIDUAL');
  const [values, setValues] = useState<Record<string, string>>({});
  const groups = useMemo(() => weightGroupsOf(troop), [troop]);

  /** The average a row takes when it has no weight of its own, or null. */
  const averageOf = (row: ReceptionRow): number | null => {
    const key = choice === 'BY_CATEGORY' ? weightGroupOfRow(row, troop) : null;

    return key === null ? null : averageWritten(values[key]);
  };

  return {
    choice,
    setChoice,
    groups,
    valueOf: (key: string) => values[key] ?? '',
    setValue: (key: string, value: string) => setValues((current) => ({ ...current, [key]: value })),
    averageOf,
    /** Back to weighing one by one, with no averages: a new reception. */
    reset: () => {
      setChoice('INDIVIDUAL');
      setValues({});
    }
  };
}

export type CategoryWeights = ReturnType<typeof useCategoryWeights>;
