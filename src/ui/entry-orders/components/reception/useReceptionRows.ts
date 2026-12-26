import { useMemo, useState } from 'react';
import type { EntryOrderWarning } from '@/core/entry-orders/domain/entities/EntryOrder';
import type { ReceptionRow } from '@/core/entry-orders/domain/entities/ReceptionRow';
import type { DteRowError } from '@/core/entry-orders/domain/errors/EntryOrderErrors';
import {
  type AssignableField,
  type AverageOfRow,
  animalsOf,
  emptyRow,
  fillBlank,
  laidOut,
  newTagsOf,
  rowCountsOf,
  taggedRows,
  withTags,
  withoutRow,
  writeRow
} from '@/core/entry-orders/domain/rules/receptionRows';

/**
 * The animals that arrived, one row per caravan written down, entered like a spreadsheet — cell by
 * cell, or by pasting a list into any cell, which spreads it over as many rows. A tag may carry
 * its sex ("0331 M"); `asksSex` false (an order of one sex) keeps that apart as `said_sex`. Sex, breed and
 * category can then be assigned in bulk, and each row marks what the animal came off the truck
 * with. Blank rows are ignored.
 */
export function useReceptionRows({ asksSex = true }: { asksSex?: boolean } = {}) {
  const [rows, setRows] = useState<ReceptionRow[]>(() => [emptyRow()]);
  const [rowErrors, setRowErrors] = useState<DteRowError[]>([]);
  const [warnings, setWarnings] = useState<EntryOrderWarning[]>([]);
  const filled = useMemo(() => taggedRows(rows), [rows]);
  const counts = useMemo(() => rowCountsOf(rows), [rows]);

  /** Index of a row among the filled ones, or -1 when it is blank. */
  const sentIndexOf = (key: number): number => filled.findIndex((row) => row.key === key);

  /** Editing a row clears what the server said about it. */
  const updateRow = (key: number, patch: Partial<ReceptionRow>) => {
    const sentIndex = sentIndexOf(key);

    setRows((current) => writeRow(current, key, patch, asksSex));
    setRowErrors((current) => current.filter((error) => error.row !== sentIndex));
  };

  const removeRow = (key: number) => {
    setRows((current) => withoutRow(current, key));
    setRowErrors([]);
  };

  /**
   * "Sin sexo → Macho": only over the caravans still blank, so nothing declared is overwritten.
   * `applies` narrows it further (a category only goes to the caravans whose sex it admits).
   */
  const assignBlank = (
    field: AssignableField,
    value: ReceptionRow['sex'] | ReceptionRow['breed_position'],
    applies: (row: ReceptionRow) => boolean = () => true
  ) => {
    setRows((current) => fillBlank(current, field, value, applies));
    setRowErrors((current) => current.filter((error) => error.field !== field));
  };

  /** Caravans read from a document (the TRI). Returns how many were added. */
  const appendTags = (tags: string[]): number => {
    const fresh = newTagsOf(rows, tags);

    setRows((current) => withTags(current, fresh));

    return fresh.length;
  };

  const ensureRows = (count: number) => setRows((current) => laidOut(current, count));

  const reset = () => {
    setRows([emptyRow()]);
    setRowErrors([]);
    setWarnings([]);
  };

  return {
    rows,
    sentIndexOf,
    updateRow,
    removeRow,
    assignBlank,
    appendTags,
    ensureRows,
    counts,
    /** The rows to send, with the average of their category when they have no weight of their own. */
    animals: (averageOf?: AverageOfRow) => animalsOf(rows, averageOf),
    reset,
    rowErrors,
    setRowErrors,
    warnings,
    setWarnings
  };
}

export type ReceptionRows = ReturnType<typeof useReceptionRows>;
