import { useCallback, useMemo, useState } from 'react';
import type { BirthFieldPayload } from '@/features/birth-orders/types';
import type { WeighingIncidentDeclaration } from '@/features/milestone-weighings/types';
import { BirthRollFemale, BirthRollValue, emptyBirthValue, isDeclared, rowProblem, toBirthFieldPayload } from './birthRollTypes';

/**
 * The values of the calving grid, one per female, and what can be sent. Rows without an outcome
 * or N are females that did not calve (yet); `resolved` are the ones that declare something —
 * what happened, or that she passed her due date without calving.
 */
export function useBirthRollState(females: BirthRollFemale[]) {
  const [values, setValues] = useState<Record<number, BirthRollValue>>({});
  /** A problem with the weighing, declared for the calves weighed later. */
  const [incident, setIncident] = useState<WeighingIncidentDeclaration | null>(null);

  const valueOf = useCallback((id: number): BirthRollValue => values[id] ?? emptyBirthValue(), [values]);

  const patch = useCallback((id: number, change: Partial<BirthRollValue>) => {
    setValues((prev) => ({ ...prev, [id]: { ...(prev[id] ?? emptyBirthValue()), ...change } }));
  }, []);

  /** An explicit act: the date of the round in every resolved row still without one. Never implicit. */
  const fillMissingDates = useCallback(
    (date: string) =>
      setValues((prev) => {
        const next = { ...prev };
        Object.entries(next).forEach(([id, value]) => {
          if (isDeclared(value) && !value.birthDate) next[Number(id)] = { ...value, birthDate: date };
        });

        return next;
      }),
    []
  );

  const resolved = useMemo(() => females.filter((f) => isDeclared(valueOf(f.caravanId))), [females, valueOf]);
  const unresolved = females.length - resolved.length;

  const problems = useMemo(
    () =>
      resolved
        .map((f) => {
          const problem = rowProblem(valueOf(f.caravanId));

          return problem ? `${f.identification}: ${problem}.` : null;
        })
        .filter((p): p is string => p !== null),
    [resolved, valueOf]
  );

  const counts = useMemo(() => {
    const byOutcome = { LIVE: 0, STILLBORN: 0, PERINATAL_DEATH: 0, ABORTION: 0, OVERDUE: 0 };
    resolved.forEach((f) => {
      const value = valueOf(f.caravanId);

      if (value.outcome !== '') byOutcome[value.outcome] += 1;
      else if (value.overdue) byOutcome.OVERDUE += 1;
    });

    return byOutcome;
  }, [resolved, valueOf]);

  /** Live calves without weight: still to mark «Se pesa después», and already marked. */
  const weights = useMemo(() => {
    const live = resolved.map((f) => ({ id: f.caravanId, value: valueOf(f.caravanId) })).filter((r) => r.value.outcome === 'LIVE');
    const blank = live.filter((r) => r.value.calfWeight.trim() === '');

    return {
      missingIds: blank.filter((r) => !r.value.calfNotWeighed).map((r) => r.id),
      weighLater: blank.filter((r) => r.value.calfNotWeighed).length
    };
  }, [resolved, valueOf]);

  const markWeighLater = useCallback(
    (ids: number[]) =>
      setValues((prev) => {
        const next = { ...prev };
        ids.forEach((id) => {
          next[id] = { ...(next[id] ?? emptyBirthValue()), calfNotWeighed: true };
        });

        return next;
      }),
    []
  );

  const payload = useCallback(
    (): BirthFieldPayload[] => resolved.map((f) => toBirthFieldPayload(f, valueOf(f.caravanId))),
    [resolved, valueOf]
  );

  return {
    valueOf,
    patch,
    fillMissingDates,
    resolved,
    unresolved,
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
