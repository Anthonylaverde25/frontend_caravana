import { useCallback, useMemo, useState } from 'react';
import type { CategoryPairValue } from '@/components/caravan/CategoryChangeCell';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import { categoryOptions, labelOfPair, optionKey, type CategoryOption } from '@/features/categories/categoryLabels';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import { WEANING_CATEGORY_CODES, weaningCategoryCodes } from '@/core/categories/domain/weaningCategories';
import { emptyCalf } from '@/core/weaning-orders/domain/rules/weaningPayloads';
import type { CalfDraft, WeaningOrderStart } from '../../hooks/useWeaningOrderForm';

const sexOf = (calf: BirthHistoryRecord): 'M' | 'H' | null => (calf.calf_sex === 'M' || calf.calf_sex === 'H' ? calf.calf_sex : null);

/** The option key of the category the calf has now, or null when it has none. */
export const currentKeyOf = (calf: BirthHistoryRecord): string | null =>
  calf.calf_category_id != null ? optionKey(calf.calf_category_id, calf.calf_subcategory_id) : null;

const pairOfKey = (key: string): CategoryPairValue | null => {
  const [category, subcategory] = key.split(':');

  return category ? { categoryId: Number(category), subcategoryId: subcategory ? Number(subcategory) : null } : null;
};

const keyOfPair = (pair: CategoryPairValue | null | undefined): string | null =>
  pair ? optionKey(pair.categoryId, pair.subcategoryId) : null;

/** What one bulk choice did: calves that took it, and calves it does not fit (sex or castration). */
export interface CategoryAssignResult {
  applied: number;
  skipped: number;
}

/**
 * "Categoría" → "Categoría nueva" of each calf when the weaning already happened, the way the
 * activity transfer has it: the new one starts equal to the current one (no change) and is changed
 * only where it applies, per row or for many calves at once. Only the categories a calf may take at
 * weaning are offered (sex and castration), plus the one it already has.
 *
 * "Registrar destetadas" opens with what the order planned; going back to the current one there is
 * said explicitly, so the backend does not apply the plan instead.
 *
 * `fits` narrows each calf's list to what its destination batch receives; the category it already
 * shows stays listed, so a value is never left without its option.
 */
export function useCalfCategories(fits?: (calf: BirthHistoryRecord, key: string) => boolean) {
  const { categories } = useAnimalCategories();
  const [chosen, setChosen] = useState<Record<number, string>>({});
  const [planned, setPlanned] = useState<Record<number, string>>({});

  const reset = useCallback((initial: WeaningOrderStart | null | undefined) => {
    const declared = Object.entries(initial?.calves ?? {}).flatMap(([id, calf]) => {
      const key = keyOfPair(calf.category);

      return key ? [[Number(id), key] as const] : [];
    });

    setChosen(Object.fromEntries(declared));
    setPlanned(initial?.sourceOrder ? Object.fromEntries(declared) : {});
  }, []);

  /** Options by "sex|castrated|current category": many calves share the same list. */
  const optionsCache = useMemo(() => new Map<string, CategoryOption[]>(), [categories]);

  const optionsOf = (calf: BirthHistoryRecord): CategoryOption[] => {
    const shown = chosen[calf.calf_id] ?? currentKeyOf(calf);

    return fits ? weaningOptionsOf(calf).filter((o) => o.key === shown || fits(calf, o.key)) : weaningOptionsOf(calf);
  };

  /** How many categories the calf could take at weaning that its destination batch does not receive. */
  const narrowedOf = (calf: BirthHistoryRecord): number => weaningOptionsOf(calf).length - optionsOf(calf).length;

  /** What sex and castration allow at weaning, plus the category the calf already has. */
  const weaningOptionsOf = (calf: BirthHistoryRecord): CategoryOption[] => {
    const sex = sexOf(calf);
    const cacheKey = `${sex}|${calf.calf_is_castrated}|${calf.calf_category_id ?? ''}`;
    const cached = optionsCache.get(cacheKey);

    if (cached) return cached;

    const allowed = weaningCategoryCodes(sex, sex === 'M' ? calf.calf_is_castrated : null);
    const options = categoryOptions(
      categories.filter((c) => allowed.includes(c.code.toUpperCase()) || c.id === calf.calf_category_id),
      sex
    );
    optionsCache.set(cacheKey, options);

    return options;
  };

  /** Every category a calf may take at weaning, to choose one for many calves at once. */
  const bulkOptions = useMemo(
    () => categoryOptions(categories.filter((c) => (WEANING_CATEGORY_CODES as readonly string[]).includes(c.code.toUpperCase()))),
    [categories]
  );

  const keyOf = (calf: BirthHistoryRecord): string => chosen[calf.calf_id] ?? currentKeyOf(calf) ?? '';

  const currentLabelOf = (calf: BirthHistoryRecord): string =>
    labelOfPair(categories, calf.calf_category_id, calf.calf_subcategory_id) ?? 'Sin categoría';

  const isChanged = (calf: BirthHistoryRecord): boolean => {
    const key = keyOf(calf);

    return key !== '' && key !== currentKeyOf(calf);
  };

  const set = (calfId: number, key: string) => setChosen((prev) => ({ ...prev, [calfId]: key }));

  /**
   * One category for many calves: only those it fits (sex, castration, destination batch) take it;
   * `null` puts each back to its current one.
   */
  const assign = (calves: BirthHistoryRecord[], key: string | null): CategoryAssignResult => {
    const fits = key === null ? calves : calves.filter((calf) => optionsOf(calf).some((o) => o.key === key));

    setChosen((prev) => {
      const next = { ...prev };
      fits.forEach((calf) => {
        next[calf.calf_id] = key ?? currentKeyOf(calf) ?? '';
      });

      return next;
    });

    return { applied: fits.length, skipped: calves.length - fits.length };
  };

  /**
   * Each calf with its new category: the pair when it changes, null when it keeps its own — or,
   * against an order that planned a change, its current pair, so keeping it is what gets recorded.
   */
  const apply = (calfIds: number[], calves: Record<number, CalfDraft>, recordsById: Map<number, BirthHistoryRecord>): Record<number, CalfDraft> =>
    Object.fromEntries(
      calfIds.map((id) => {
        const calf = recordsById.get(id);
        const draft = calves[id] ?? emptyCalf();

        if (!calf) return [id, draft];

        const key = keyOf(calf);
        const current = currentKeyOf(calf);
        const againstPlan = planned[id] !== undefined && planned[id] !== current;
        const category = key !== '' && (key !== current || againstPlan) ? pairOfKey(key) : null;

        return [id, { ...draft, category }];
      })
    );

  return { reset, optionsOf, weaningOptionsOf, narrowedOf, bulkOptions, keyOf, currentLabelOf, isChanged, set, assign, apply };
}

export type CalfCategories = ReturnType<typeof useCalfCategories>;
