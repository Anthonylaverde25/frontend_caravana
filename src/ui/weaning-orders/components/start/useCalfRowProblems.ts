import { useCallback, useState } from 'react';
import type { BirthHistoryRecord } from '@/features/gestation/hooks/useBirthHistory';
import type { WeaningRowProblem } from '@/features/weaning-orders/types';

/** A cell of the start grid that the operator changes to fix a refused calf. */
export type CalfProblemCell = 'category' | 'destination' | 'weight';

/** Which cell each refusal points at: either one of its cells fixes it. Others mark only the row. */
const CELLS_BY_CODE: Record<string, CalfProblemCell[]> = {
  BATCH_DOES_NOT_TAKE_CATEGORY: ['category', 'destination'],
  CATEGORY_NOT_ALLOWED_AT_WEANING: ['category'],
  CATEGORY_SEX_MISMATCH: ['category'],
  DESTINATION_MISSING: ['destination'],
  UNKNOWN_DESTINATION: ['destination'],
  DESTINATION_ACTIVITY_MISMATCH: ['destination'],
  INVALID_WEIGHT: ['weight']
};

/** What one calf row shows while its refusal stands. */
export interface CalfRowProblem {
  message: string;
  cells: Set<CalfProblemCell>;
}

interface Marked {
  problems: WeaningRowProblem[];
  /** What the row said when it was refused; once it says something else, the mark goes away. */
  snapshot: string;
}

/**
 * The calves the server refused on "Registrar" / "Crear", marked on the start grid: the status
 * column says why, the cell to fix gets the error ring. A mark lasts while the row says what it
 * said when it was refused — changing its category, batch or weight clears it, without waiting for
 * another click. `snapshotOf` is what the row says now.
 */
export function useCalfRowProblems(snapshotOf: (calf: BirthHistoryRecord) => string) {
  const [marked, setMarked] = useState<Record<string, Marked>>({});

  const mark = (byTag: Record<string, WeaningRowProblem[]>, calves: BirthHistoryRecord[]) => {
    const next: Record<string, Marked> = {};

    calves.forEach((calf) => {
      const tag = (calf.calf_identification ?? '').trim().toUpperCase();
      const problems = byTag[tag];

      if (tag && problems?.length) next[tag] = { problems, snapshot: snapshotOf(calf) };
    });
    setMarked(next);
  };

  const clear = useCallback(() => setMarked({}), []);

  const of = (calf: BirthHistoryRecord): CalfRowProblem | null => {
    const entry = marked[(calf.calf_identification ?? '').trim().toUpperCase()];

    if (!entry || entry.snapshot !== snapshotOf(calf)) return null;

    return {
      message: entry.problems.map((p) => p.message).join(' '),
      cells: new Set(entry.problems.flatMap((p) => CELLS_BY_CODE[p.code] ?? []))
    };
  };

  return { mark, clear, of };
}

export type CalfRowProblems = ReturnType<typeof useCalfRowProblems>;
