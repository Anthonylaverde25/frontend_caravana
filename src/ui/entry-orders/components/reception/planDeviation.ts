import { type DestinationRule, type DistributionLine, ruleLabel } from '@/ui/batches/components/external/destination/coverage';
import type { BatchKey } from './receptionDestinations';

/**
 * A reception against the order's plan: whether its destination says something else, and both in
 * words for the notice ("Planificado: Rodeo Cría Norte · Ahora: Vaquillonas 1er Servicio").
 */

/** Where a change of destination at the chute applies: this reception, or what arrives after too. */
export type DestinationScope = 'ONCE' | 'FORWARD';

/** The reasons offered in one click; anything else is typed. */
export const DEVIATION_REASONS = ['Lote lleno', 'Sanidad', 'Categoría o peso distinto', 'Error del plan'] as const;

const keyOf = (r: DestinationRule) => `${r.category_position}:${r.breed_position ?? '-'}:${r.sex_scope}:${r.destination_batch_id}`;

export const sameRules = (a: DestinationRule[], b: DestinationRule[]): boolean =>
  a.length === b.length && [...a.map(keyOf)].sort().join('|') === [...b.map(keyOf)].sort().join('|');

/** A plan in words: the batch alone when everything goes there, else rule by rule. */
export const planLabelOf = (
  rules: DestinationRule[],
  lines: DistributionLine[],
  nameOf: (key: BatchKey) => string,
  transitName: string
): string => {
  if (rules.length === 0) return `${transitName} (tránsito)`;

  const batches = [...new Set(rules.map((r) => r.destination_batch_id))];

  if (batches.length === 1 && rules.every((r) => r.sex_scope === 'ALL' && r.breed_position == null) && rules.length === lines.length)
    return nameOf(batches[0]);

  return rules
    .map((r) => `${ruleLabel(lines.find((l) => l.position === r.category_position), r.sex_scope, r.breed_position ?? null)} → ${nameOf(r.destination_batch_id)}`)
    .join('; ');
};
