import type { DestinationSexScope, SexComposition } from '@/features/entry-orders/types';
import { type DestinationRule, type DistributionLine, breedSplittable, ruleLabel, splittable } from '@/core/entry-orders/domain/rules/destinationCoverage';

/**
 * How a category line is split to send its animals to batches: all together, by sex, by breed, or
 * by breed and sex. Each split makes its groups, and each group takes one rule.
 */

const breedOf = (rule: DestinationRule): number | null => rule.breed_position ?? null;

/** All together, by sex, by breed, or by breed and sex. */
export type LineSplit = 'NONE' | 'SEX' | 'BREED' | 'BREED_SEX';

export const LINE_SPLIT_LABEL: Record<LineSplit, string> = {
  NONE: 'Juntos',
  SEX: 'Por sexo',
  BREED: 'Por raza',
  BREED_SEX: 'Raza y sexo'
};

/** The ways this line can be split in this troop; "Juntos" always. */
export const splitOptionsOf = (line: DistributionLine, composition: SexComposition | null | undefined): LineSplit[] => {
  const bySex = splittable(line, composition);
  const byBreed = breedSplittable(line);

  return ['NONE', ...(bySex ? ['SEX' as const] : []), ...(byBreed ? ['BREED' as const] : []), ...(bySex && byBreed ? ['BREED_SEX' as const] : [])];
};

/** How the rules of a line split it. */
export const splitOfRules = (lineRules: DestinationRule[]): LineSplit => {
  const byBreed = lineRules.some((r) => breedOf(r) != null);
  const bySex = lineRules.some((r) => r.sex_scope !== 'ALL');

  return byBreed ? (bySex ? 'BREED_SEX' : 'BREED') : bySex ? 'SEX' : 'NONE';
};

/** One group of a split line: the animals of a breed (or every breed) and a sex (or both). */
export interface LineGroup {
  breed: number | null;
  scope: DestinationSexScope;
}

export const groupsOf = (line: DistributionLine, split: LineSplit): LineGroup[] => {
  const breeds = (line.breeds ?? []).map((b) => b.position);

  switch (split) {
    case 'SEX':
      return [{ breed: null, scope: 'M' }, { breed: null, scope: 'H' }];
    case 'BREED':
      return breeds.map((breed) => ({ breed, scope: 'ALL' as const }));
    case 'BREED_SEX':
      return breeds.flatMap((breed) => [{ breed, scope: 'M' as const }, { breed, scope: 'H' as const }]);
    default:
      return [{ breed: null, scope: 'ALL' }];
  }
};

/** The batch a group has under the rules of its line, exactly (no fallback). */
export const batchOfGroup = (lineRules: DestinationRule[], group: LineGroup): number | null =>
  lineRules.find((r) => breedOf(r) === group.breed && r.sex_scope === group.scope)?.destination_batch_id ?? null;

/**
 * The rules of a line re-split: each new group keeps the batch its animals had (the first rule that
 * took some of them), so switching never loses what was chosen when it still applies.
 */
export const resplit = (line: DistributionLine, lineRules: DestinationRule[], split: LineSplit): DestinationRule[] =>
  groupsOf(line, split).flatMap((group) => {
    const from = lineRules.find(
      (r) =>
        (group.breed == null || breedOf(r) == null || breedOf(r) === group.breed) &&
        (group.scope === 'ALL' || r.sex_scope === 'ALL' || r.sex_scope === group.scope)
    );

    return from
      ? [{ category_position: line.position, breed_position: group.breed, sex_scope: group.scope, destination_batch_id: from.destination_batch_id }]
      : [];
  });

/** How many head a group is, when the purchase says it: the breed's, or the sex's of the line. */
export const headOfGroup = (line: DistributionLine, group: LineGroup): number | null => {
  if (group.breed != null && group.scope === 'ALL') return line.breeds?.find((b) => b.position === group.breed)?.headCount ?? null;
  if (group.breed == null && group.scope === 'M') return line.males ?? null;
  if (group.breed == null && group.scope === 'H') return line.females ?? null;

  return null;
};

/** What a group is called inside its line: "Angus Negro · machos", "Hembras". */
export const groupLabel = (line: DistributionLine, group: LineGroup): string => {
  const breed = group.breed == null ? null : (line.breeds?.find((b) => b.position === group.breed)?.label ?? `Raza ${String.fromCharCode(64 + group.breed)}`);
  const sex = group.scope === 'M' ? 'machos' : group.scope === 'H' ? 'hembras' : null;
  const label = [breed, sex].filter(Boolean).join(' · ') || 'Todos';

  return label.charAt(0).toUpperCase() + label.slice(1);
};

/** A batch of the distribution and what goes there; `batchId` null is "Asignar después" (transit). */
export interface DistributionSummaryEntry {
  batchId: number | null;
  items: { label: string; head: number | null }[];
}

/**
 * What each batch receives under these rules, group by group in the order of the lines, the groups
 * without a batch last: what the "Distribuir" dialog shows beside the lines. `splits` are the
 * splits chosen while their groups may still have no batch; otherwise the rules tell them.
 */
export const summaryOf = (
  lines: DistributionLine[],
  rules: DestinationRule[],
  splits: Record<number, LineSplit> = {}
): DistributionSummaryEntry[] => {
  const byBatch = new Map<number | null, DistributionSummaryEntry>();

  lines.forEach((line) => {
    const lineRules = rules.filter((r) => r.category_position === line.position);
    const split = splits[line.position] ?? splitOfRules(lineRules);

    groupsOf(line, split).forEach((group) => {
      const batchId = batchOfGroup(lineRules, group);
      const entry = byBatch.get(batchId) ?? { batchId, items: [] };

      entry.items.push({ label: ruleLabel(line, group.scope, group.breed), head: split === 'NONE' ? line.headCount : headOfGroup(line, group) });
      byBatch.set(batchId, entry);
    });
  });

  return [...byBatch.values()].sort((a, b) => Number(a.batchId == null) - Number(b.batchId == null));
};
