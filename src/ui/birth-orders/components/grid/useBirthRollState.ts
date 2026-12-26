import { useCallback, useMemo, useState } from 'react';
import type { BirthFieldPayload } from '@/core/birth-orders/domain/entities/BirthOrder';
import { type BirthRollFemale, type BirthRollValue, type BirthRollValues, emptyBirthValue } from '@/core/birth-orders/domain/entities/BirthRoll';
import { calvesWithoutWeight, countByOutcome, resolvedFemales, roundProblems, valueIn, withMissingDates } from '@/core/birth-orders/domain/rules/birthRound';
import { toBirthFieldPayload } from '@/core/birth-orders/domain/rules/birthRow';
import type { WeighingIncidentDeclaration } from '@/core/weighing/domain/entities/WeighingIncident';

/**
 * The values of the calving grid, one per female, and what can be sent. Rows without an outcome
 * or N are females that did not calve (yet); `resolved` are the ones that declare something —
 * what happened, or that she passed her due date without calving.
 */
export function useBirthRollState(females: BirthRollFemale[]) {
  const [values, setValues] = useState<BirthRollValues>({});
  /** A problem with the weighing, declared for the calves weighed later. */
  const [incident, setIncident] = useState<WeighingIncidentDeclaration | null>(null);

  const valueOf = useCallback((id: number): BirthRollValue => valueIn(values, id), [values]);

  const patch = useCallback((id: number, change: Partial<BirthRollValue>) => {
    setValues((prev) => ({ ...prev, [id]: { ...valueIn(prev, id), ...change } }));
  }, []);

  /** An explicit act: the date of the round in every resolved row still without one. Never implicit. */
  const fillMissingDates = useCallback((date: string) => setValues((prev) => withMissingDates(prev, date)), []);

  const markWeighLater = useCallback(
    (ids: number[]) =>
      setValues((prev) => ({ ...prev, ...Object.fromEntries(ids.map((id) => [id, { ...valueIn(prev, id), calfNotWeighed: true }])) })),
    []
  );

  const resolved = useMemo(() => resolvedFemales(females, values), [females, values]);
  const problems = useMemo(() => roundProblems(resolved, values), [resolved, values]);
  const counts = useMemo(() => countByOutcome(resolved, values), [resolved, values]);
  const weights = useMemo(() => calvesWithoutWeight(resolved, values), [resolved, values]);

  const payload = useCallback(
    (): BirthFieldPayload[] => resolved.map((f) => toBirthFieldPayload(f.caravanId, valueIn(values, f.caravanId))),
    [resolved, values]
  );

  return {
    valueOf,
    patch,
    fillMissingDates,
    resolved,
    unresolved: females.length - resolved.length,
    problems,
    counts,
    payload,
    weights,
    markWeighLater,
    incident: weights.weighLater > 0 ? incident : null,
    setIncident
  };
}

export type BirthRollState = ReturnType<typeof useBirthRollState>;
