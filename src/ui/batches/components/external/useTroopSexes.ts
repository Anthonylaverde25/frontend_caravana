import { useEffect, useState } from 'react';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import type { SexComposition } from '@/features/entry-orders/types';
import type { ExternalBatchForm } from './externalFormParts';

/** What the calves are: all males, all females, or mixed (how many of each, optional). */
export type CalfSex = 'M' | 'H' | 'MIXED';

/**
 * The sexes of the troop, out of its category lines: a heifer is a female and a steer a male, so
 * only a category of both sexes (Ternero) says on its own line what was bought: all males, all
 * females, or mixed ("Mixto", the default) — and of a mixed troop, if the buyer knows, how many of
 * each. Mixed without counts, each caravan says its sex when it is received. The troop's composition and its males and
 * females (what the order stores and the server checks) follow from the lines and are never asked
 * apart.
 *
 * With more than one line of both sexes the split could not be told: the composition is then left
 * as declared (not expected with today's catalogue, where only Ternero is of both sexes).
 */
export function useTroopSexes(form: ExternalBatchForm) {
  const { watch, setValue } = form;
  const { data: catalogue = [] } = useAnimalCategories();
  const lines = watch('categories') ?? [];
  const composition = watch('sex_composition');
  const maleCount = watch('male_count');
  const femaleCount = watch('female_count');

  const sexOf = (categoryId: number | null) => catalogue.find((c) => c.id === categoryId)?.sex ?? null;
  const headOf = (sex: string) =>
    lines.filter((line) => sexOf(line.category_id) === sex).reduce((sum, line) => sum + (Number(line.head_count) || 0), 0);
  const calfIndexes = lines.map((line, i) => (sexOf(line.category_id) === 'BOTH' ? i : -1)).filter((i) => i >= 0);
  const calfIndex = calfIndexes.length === 1 ? calfIndexes[0] : null;
  const fixedMales = headOf('M');
  const fixedFemales = headOf('H');
  const calves = calfIndex != null ? Number(lines[calfIndex]?.head_count) || 0 : 0;
  const allKnown = catalogue.length > 0 && lines.length > 0 && lines.every((line) => line.category_id == null || sexOf(line.category_id) != null);

  /** How many calves are males, as the saved composition says (a draft, a scanned sheet). */
  const declaredMales = (): number | null => {
    if (composition === 'MALE') return calves;
    if (composition === 'FEMALE') return 0;
    if (composition === 'MIXED' && maleCount != null) return Math.max(0, Number(maleCount) - fixedMales);

    return null;
  };

  // "Mixto" unless said otherwise: the sex of each calf is then written at the reception.
  const [calfSex, setCalfSexState] = useState<CalfSex>('MIXED');
  // Of a mixed troop, how many are males (null: not declared). The females are the rest.
  const [calfMales, setCalfMalesState] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  // A draft or a scanned sheet brings its composition once the catalogue tells the categories' sexes.
  useEffect(() => {
    if (loaded || !allKnown || calfIndex == null) return;

    const males = declaredMales();

    if (males != null && calves > 0 && males === calves) setCalfSexState('M');
    else if (males === 0 && calves > 0) setCalfSexState('H');
    else {
      setCalfSexState('MIXED');
      setCalfMalesState(males);
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allKnown, calfIndex, composition]);

  const write = (next: SexComposition | null, males: number | null, females: number | null) => {
    if (composition !== next) setValue('sex_composition', next as never, { shouldValidate: form.formState.isSubmitted });
    if ((watch('male_count') ?? null) !== males) setValue('male_count', males as never, { shouldDirty: true });
    if ((watch('female_count') ?? null) !== females) setValue('female_count', females as never, { shouldDirty: true });
  };

  // The composition the lines say, kept in the form as the order stores it.
  useEffect(() => {
    if (!allKnown || calfIndexes.length > 1 || (calfIndex != null && !loaded)) return;

    const calfM = calfSex === 'M' ? calves : calfSex === 'H' ? 0 : calfMales == null ? null : Math.min(calfMales, calves);
    const males = fixedMales + (calfM ?? 0);
    const females = fixedFemales + (calfM == null ? 0 : calves - calfM);

    // Calves not split: both sexes may come, how many of each is seen at the chute.
    if (calfIndex != null && calfM == null) write('MIXED', null, null);
    else if (males > 0 && females > 0) write('MIXED', males, females);
    else if (males > 0) write('MALE', null, null);
    else if (females > 0) write('FEMALE', null, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allKnown, loaded, calfIndex, calfIndexes.length, calfSex, calfMales, calves, fixedMales, fixedFemales]);

  const clamp = (value: number | null) => (value == null ? null : Math.max(0, Math.min(calves, Math.round(value))));

  return {
    /** The line of the calves (Ternero), which may split its head by sex; null when there is none. */
    calfIndex,
    calves,
    calfSex,
    setCalfSex: (sex: CalfSex) => setCalfSexState(sex),
    calfMales,
    calfFemales: calfMales == null ? null : calves - Math.min(calfMales, calves),
    /** Typing the males fills the females with the rest; empty, the split is not declared. */
    setCalfMales: (value: number | null) => setCalfMalesState(clamp(value)),
    setCalfFemales: (value: number | null) => setCalfMalesState(value == null ? null : clamp(calves - value)),
    /** "6 machos y 4 hembras", once the lines tell it; null while the split is to be seen at the chute. */
    summary:
      composition === 'MIXED'
        ? maleCount != null && femaleCount != null
          ? `${maleCount} ${Number(maleCount) === 1 ? 'macho' : 'machos'} y ${femaleCount} ${Number(femaleCount) === 1 ? 'hembra' : 'hembras'}`
          : null
        : composition === 'MALE'
          ? 'todos machos'
          : composition === 'FEMALE'
            ? 'todas hembras'
            : null
  };
}

export type TroopSexes = ReturnType<typeof useTroopSexes>;
