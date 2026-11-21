import { useEffect } from 'react';
import type { ExternalBatchForm } from '../externalFormParts';

/** A breed of the purchase as the form keeps it: the category line it belongs to; null, the whole troop. */
export interface BreedEntry {
  breed_id: number | null;
  color_id: number | null;
  category_position?: number | null;
  /** Head of its line of this breed, optional; only asked when the line has more than one breed. */
  head_count?: number | null;
}

/** A breed entry and its index in the form's `breeds` (its letter, and where its errors are). */
export interface IndexedBreed {
  entry: BreedEntry;
  index: number;
}

const positionOf = (entry: BreedEntry) => entry.category_position ?? null;

/** By line, the whole troop's last: the letters (A, B, C…) then read in the order of the lines. */
const byLine = (entries: BreedEntry[]) =>
  [...entries].sort((a, b) => (positionOf(a) ?? Number.MAX_SAFE_INTEGER) - (positionOf(b) ?? Number.MAX_SAFE_INTEGER));

const blank = (position: number): BreedEntry => ({ breed_id: null, color_id: null, category_position: position, head_count: null });

/** A line left with one breed: that breed is the whole line, so its count says nothing. */
const clearLoneCounts = (entries: BreedEntry[]) =>
  entries.map((b) =>
    b.head_count != null && entries.filter((o) => positionOf(o) === positionOf(b)).length === 1 ? { ...b, head_count: null } : b
  );

/**
 * The breeds of the purchase, held by the line of the troop they belong to: each category line
 * declares its own breed and coat ("5 Vaquillona · Angus Negro"), and may add more. The form keeps
 * the same `breeds` the order stores (with `category_position`), so nothing changes for the server.
 *
 * Every line keeps at least one breed slot. A single line owns every breed. Breeds of the whole
 * troop (an older draft, a scanned sheet with several lines) are kept apart, never reassigned.
 */
export function useTroopBreeds(form: ExternalBatchForm) {
  const { watch, setValue, formState } = form;
  const breeds = (watch('breeds') ?? []) as BreedEntry[];
  const lineCount = (watch('categories') ?? []).length;
  const positionsKey = breeds.map((b) => positionOf(b) ?? '*').join(',');

  const write = (next: BreedEntry[], validate = formState.isSubmitted) =>
    setValue('breeds', byLine(next) as never, { shouldValidate: validate, shouldDirty: true });

  useEffect(() => {
    let next = breeds;

    if (lineCount === 1 && next.some((b) => positionOf(b) == null)) next = next.map((b) => ({ ...b, category_position: 1 }));

    if (!next.some((b) => positionOf(b) == null)) {
      for (let position = 1; position <= lineCount; position++) {
        if (!next.some((b) => positionOf(b) === position)) next = [...next, blank(position)];
      }
    }

    if (next !== breeds) write(next, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineCount, positionsKey]);

  /** The breeds of a line (position 1, 2…), or of the whole troop (null). */
  const of = (position: number | null): IndexedBreed[] =>
    breeds.map((entry, index) => ({ entry, index })).filter(({ entry }) => positionOf(entry) === position);

  return {
    of,
    add: (position: number) => write([...breeds, blank(position)]),
    update: (index: number, patch: Partial<BreedEntry>) => write(breeds.map((b, i) => (i === index ? { ...b, ...patch } : b))),
    remove: (index: number) => write(clearLoneCounts(breeds.filter((_, i) => i !== index))),
    /** A category line removed: its breeds go with it, and the lines after it move up one place. */
    removeLine: (position: number) =>
      write(
        breeds
          .filter((b) => positionOf(b) !== position)
          .map((b) => {
            const at = positionOf(b);

            return at != null && at > position ? { ...b, category_position: at - 1 } : b;
          })
      )
  };
}

export type TroopBreeds = ReturnType<typeof useTroopBreeds>;
