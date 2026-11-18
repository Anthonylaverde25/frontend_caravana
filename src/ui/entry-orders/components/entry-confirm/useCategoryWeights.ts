import { useMemo, useState } from 'react';
import { CategoryLine, admitsSex } from '@/features/entry-orders/categoryLines';
import type { ReceptionRow, ReceptionTroopContext } from '../reception/useReceptionRows';

export type WeighingChoice = 'INDIVIDUAL' | 'BY_CATEGORY';

/** A category of the troop and a sex it admits: what one average weight is given to. */
export interface WeightGroup {
  key: string;
  label: string;
}

/** A line whose sex is unknown admits both. */
const admits = (line: CategoryLine, sex: 'M' | 'H') => line.sex == null || admitsSex(line, sex);

const keyOf = (position: number, sex: 'M' | 'H') => `${position}:${sex}`;

/** One group per category and sex: a calf of each sex is weighed apart (ternero / ternera). */
export const weightGroupsOf = (troop: ReceptionTroopContext): WeightGroup[] => {
  const sexes: ('M' | 'H')[] = troop.inheritedSex ? [troop.inheritedSex] : ['M', 'H'];

  return troop.categories.flatMap((line) =>
    sexes
      .filter((sex) => admits(line, sex))
      .map((sex) => ({
        key: keyOf(line.position, sex),
        label: `${line.name ?? `Categoría ${line.position}`}${sexes.length > 1 ? (sex === 'M' ? ' · machos' : ' · hembras') : ''}`
      }))
  );
};

/** The group of a row: its sex (or the troop's) and its category (or the only one that sex admits). */
export const groupKeyOf = (row: ReceptionRow, troop: ReceptionTroopContext): string | null => {
  const sex = row.sex || troop.inheritedSex;

  if (!sex) return null;

  if (row.category_position !== '') return keyOf(Number(row.category_position), sex);

  const lines = troop.categories.filter((line) => admits(line, sex));

  return lines.length === 1 ? keyOf(lines[0].position, sex) : null;
};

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

  const averageOfGroup = (key: string): number | null => {
    const value = Number((values[key] ?? '').replace(',', '.'));

    return choice === 'BY_CATEGORY' && Number.isFinite(value) && value > 0 ? value : null;
  };

  /** The average a row takes when it has no weight of its own, or null. */
  const averageOf = (row: ReceptionRow): number | null => {
    const key = groupKeyOf(row, troop);

    return key === null ? null : averageOfGroup(key);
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
