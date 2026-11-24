import type { DestinationSexScope, EntryOrderDestinationPayload, SexComposition } from '@/features/entry-orders/types';

/**
 * Where the animals of a purchase go, by category line, and within a line by breed and sex — the
 * same rules the server applies (EntryDestinationPlan). An animal goes to the most precise rule
 * that takes it (breed and sex, breed, sex, the whole line), else to the transit batch. A line is
 * split by sex only when its category admits both sexes and the troop brings both, and by breed
 * only when it may be of more than one.
 */

export type CategorySex = 'M' | 'H' | 'BOTH';
export type AnimalSexCode = 'M' | 'H';

/** A breed an animal of a line may be of: the line's own, or one declared for the whole troop. */
export interface DistributionBreed {
  /** 1, 2, 3…: the breed line on the order (printed as A, B, C). */
  position: number;
  /** "Angus Negro". */
  label: string;
  /** Head of the line of this breed, when the purchase said it. */
  headCount: number | null;
  /** What tells this breed line apart when the lines are rewritten (breed and coat). */
  key?: string;
}

/** A category line of the form, as the distribution needs it. */
export interface DistributionLine {
  /** 1, 2, 3…: the number printed on the order. */
  position: number;
  categoryName: string;
  /** Null while the catalogue is loading. */
  categorySex: CategorySex | null;
  headCount: number | null;
  /** The breeds its animals may be of. */
  breeds?: DistributionBreed[];
  /** What tells this line apart when the lines are rewritten (its category). */
  key?: string;
  /** Of a line of both sexes, how many males and females the purchase declared; null when it did not. */
  males?: number | null;
  females?: number | null;
  /**
   * At a reception: what this DTE brings of the line ("2 cab. en este DTE"), in place of the
   * purchase's head, and the purchase as a reference ("Compra: 4 terneros · 2 machos y 2 hembras").
   */
  headLabel?: string | null;
  purchaseLabel?: string | null;
}

export type DestinationRule = EntryOrderDestinationPayload;

export const SEX_SCOPE_WORD: Record<DestinationSexScope, string | null> = { ALL: null, M: 'machos', H: 'hembras' };

const breedOf = (rule: DestinationRule): number | null => rule.breed_position ?? null;

export const splittable = (line: DistributionLine, composition: SexComposition | null | undefined): boolean =>
  line.categorySex === 'BOTH' && composition !== 'MALE' && composition !== 'FEMALE';

/** Whether the animals of a line may be of more than one breed, so they can be sent by breed. */
export const breedSplittable = (line: DistributionLine): boolean => (line.breeds?.length ?? 0) > 1;

/** The sexes an animal of this line can have in this troop. */
export const possibleSexes = (
  line: DistributionLine,
  composition: SexComposition | null | undefined
): AnimalSexCode[] => {
  const bySex: AnimalSexCode[] = composition === 'MALE' ? ['M'] : composition === 'FEMALE' ? ['H'] : ['M', 'H'];

  return line.categorySex == null || line.categorySex === 'BOTH'
    ? bySex
    : bySex.filter((sex) => sex === line.categorySex);
};

/** The batch of an animal of this line, breed and sex: the most precise rule that takes it. */
export const batchFor = (
  rules: DestinationRule[],
  position: number,
  breed: number | null,
  sex: AnimalSexCode
): number | null => {
  let best: number | null = null;
  let bestRank = Infinity;

  rules.forEach((rule) => {
    const ruleBreed = breedOf(rule);

    if (rule.category_position !== position) return;
    if (ruleBreed != null && ruleBreed !== breed) return;
    if (rule.sex_scope !== 'ALL' && rule.sex_scope !== sex) return;

    const rank = (ruleBreed != null ? 0 : 2) + (rule.sex_scope !== 'ALL' ? 0 : 1);

    if (rank < bestRank) {
      best = rule.destination_batch_id;
      bestRank = rank;
    }
  });

  return best;
};

export const splitsByBreed = (rules: DestinationRule[], position: number): boolean =>
  rules.some((r) => r.category_position === position && breedOf(r) != null);

/** The (line, breed, sex) groups no rule takes: they go to the transit batch. */
export const uncovered = (
  lines: DistributionLine[],
  composition: SexComposition | null | undefined,
  rules: DestinationRule[]
): { position: number; breed: number | null; sex: AnimalSexCode }[] =>
  lines.flatMap((line) => {
    const breeds = splitsByBreed(rules, line.position) ? (line.breeds ?? []).map((b) => b.position) : [null];

    return breeds.flatMap((breed) =>
      possibleSexes(line, composition)
        .filter((sex) => batchFor(rules, line.position, breed, sex) == null)
        .map((sex) => ({ position: line.position, breed, sex }))
    );
  });

/** Whether some animal goes to the transit batch, so it needs a name. A troop without lines does. */
export const needsTransitBatch = (
  lines: DistributionLine[],
  composition: SexComposition | null | undefined,
  rules: DestinationRule[]
): boolean => lines.length === 0 || uncovered(lines, composition, rules).length > 0;

/** "Mismo lote para toda la tropa": one rule per line, to the same batch. */
export const rulesForSameBatch = (lines: DistributionLine[], batchId: number | null): DestinationRule[] =>
  batchId == null
    ? []
    : lines.map((line) => ({ category_position: line.position, breed_position: null, sex_scope: 'ALL', destination_batch_id: batchId }));

/**
 * The rules kept after the troop changed: those of a line that is gone (or now of another
 * category), or of a breed the line can no longer be of (or that is now another breed), are
 * dropped; a rule per sex of a line that can no longer be split becomes the rule of its whole group
 * when its sex is the only one left. `before` are the lines the rules were made for. Returns how
 * many were dropped, to tell the user.
 */
export const adjustRules = (
  rules: DestinationRule[],
  lines: DistributionLine[],
  composition: SexComposition | null | undefined,
  before?: DistributionLine[]
): { rules: DestinationRule[]; dropped: number } => {
  const kept: DestinationRule[] = [];
  let dropped = 0;

  rules.forEach((rule) => {
    const line = lines.find((l) => l.position === rule.category_position);
    const was = before?.find((l) => l.position === rule.category_position);
    const breed = breedOf(rule);
    const breedNow = breed == null ? null : line?.breeds?.find((b) => b.position === breed);
    const breedWas = breed == null ? null : was?.breeds?.find((b) => b.position === breed);
    const lineMoved = was?.key != null && line?.key != null && was.key !== line.key;
    const breedMoved = breedWas?.key != null && breedNow?.key != null && breedWas.key !== breedNow.key;

    if (!line || lineMoved || (breed != null && (!breedNow || breedMoved || !breedSplittable(line)))) {
      dropped++;
      return;
    }

    if (rule.sex_scope === 'ALL' || splittable(line, composition)) {
      kept.push(rule);
      return;
    }

    const possible = possibleSexes(line, composition);
    const groupTaken = kept.some((k) => k.category_position === rule.category_position && breedOf(k) === breed);

    if (possible.length === 1 && possible[0] === rule.sex_scope && !groupTaken) kept.push({ ...rule, sex_scope: 'ALL' });
    else dropped++;
  });

  return { rules: kept, dropped };
};

/** "Vaquillona · Angus Negro · machos", or the category alone for the whole line. */
export const ruleLabel = (line: DistributionLine | undefined, scope: DestinationSexScope, breed: number | null = null): string => {
  const name = line?.categoryName ?? 'Categoría';
  const breedLabel = breed == null ? null : (line?.breeds?.find((b) => b.position === breed)?.label ?? `Raza ${String.fromCharCode(64 + breed)}`);

  return [name, breedLabel, SEX_SCOPE_WORD[scope]].filter(Boolean).join(' · ');
};

/** How the form shows the destinations of an order: one batch for all, distributed, or none. */
export const modeOf = (rules: DestinationRule[], lineCount: number): 'SAME' | 'DISTRIBUTE' | 'LATER' => {
  if (rules.length === 0) return 'LATER';

  const batches = new Set(rules.map((r) => r.destination_batch_id));
  const wholeLines = rules.every((r) => r.sex_scope === 'ALL' && breedOf(r) == null);

  return batches.size === 1 && wholeLines && rules.length === lineCount ? 'SAME' : 'DISTRIBUTE';
};
