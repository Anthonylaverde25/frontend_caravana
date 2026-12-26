import { useState } from 'react';
import type { DteHeaderError } from '@/core/entry-orders/domain/errors/EntryOrderErrors';
import { dtePayloadOf, dteProblemsOf, headsOfDte } from '@/core/entry-orders/domain/rules/dteDocument';

const today = (): string => new Date().toISOString().slice(0, 10);

/**
 * The DTE being loaded: its number, date and the head it declares. The caravans are not part of
 * it — they are written down when the animals arrive. "Registrar ingreso" also asks the day the
 * animals entered. The paper is required: every movement of bovines is covered by its DT-e
 * (Res. SENASA 841/2025).
 */
export function useDteDraft() {
  const [dteNumber, setDteNumber] = useState('');
  const [dteDate, setDteDate] = useState(today());
  const [enteredAt, setEnteredAt] = useState(today());
  const [headCount, setHeadCount] = useState('');
  const [observations, setObservations] = useState('');
  const [headerErrors, setHeaderErrors] = useState<DteHeaderError[]>([]);

  const clearError = (field: string) => setHeaderErrors((current) => current.filter((error) => error.field !== field));

  const reset = (head: number | null = null) => {
    setDteNumber('');
    setDteDate(today());
    setEnteredAt(today());
    setHeadCount(head != null && head > 0 ? String(head) : '');
    setObservations('');
    setHeaderErrors([]);
  };

  const written = { dteNumber, dteDate, headCount, observations };

  /** Marks what is missing, before asking the server, and returns whether it can be sent. */
  const validate = (fallbackHead = 0): boolean => {
    const problems = dteProblemsOf(written, fallbackHead);

    setHeaderErrors(problems);

    return problems.length === 0;
  };

  return {
    dteNumber,
    setDteNumber: (value: string) => {
      setDteNumber(value);
      clearError('dte_number');
    },
    dteDate,
    setDteDate,
    enteredAt,
    setEnteredAt,
    headCount,
    heads: headsOfDte(headCount),
    setHeadCount: (value: string) => {
      setHeadCount(value);
      clearError('head_count');
    },
    observations,
    setObservations,
    payload: () => dtePayloadOf(written),
    validate,
    reset,
    headerErrors,
    setHeaderErrors,
    isDirty: dteNumber.trim() !== '' || headCount !== '' || observations.trim() !== ''
  };
}

export type DteDraft = ReturnType<typeof useDteDraft>;
