import { categoriesAdmitting } from '@/features/entry-orders/categoryLines';
import type { SexComposition } from '@/features/entry-orders/types';
import {
  type AnimalSexCode,
  type DestinationRule,
  type DistributionLine,
  batchFor,
  possibleSexes,
  ruleLabel,
  splitsByBreed
} from '@/ui/batches/components/external/destination/coverage';
import type { ReceptionRow, ReceptionTroopContext } from './useReceptionRows';

/** A batch of the reception: an own batch by id, or the order's transit batch (which may not exist yet). */
export const TRANSIT = 'transit' as const;

export type BatchKey = number | typeof TRANSIT;

/** A batch the received head can go to, with what goes there ("Ternero · machos"). */
export interface ReceptionBatch {
  key: BatchKey;
  name: string;
  isTransit: boolean;
  /** Lines and sexes that go there. */
  rules: string[];
}

/** Where an animal of this line, breed and sex goes under these rules: its batch, or the transit batch. */
export const batchKeyFor = (rules: DestinationRule[], position: number, breed: number | null, sex: AnimalSexCode): BatchKey =>
  batchFor(rules, position, breed, sex) ?? TRANSIT;

/**
 * The batches the head of this troop can go to under these rules, in the order of the lines: the
 * same the server allows (EntryOrderEntity::possibleBatchIds), with the transit batch when some
 * group of a line has no destination.
 */
export const receptionBatchesOf = (
  lines: DistributionLine[],
  composition: SexComposition | null | undefined,
  rules: DestinationRule[],
  nameOf: (key: BatchKey) => string
): ReceptionBatch[] => {
  const byKey = new Map<BatchKey, ReceptionBatch>();

  lines.forEach((line) => {
    const sexes = possibleSexes(line, composition);
    const breeds = splitsByBreed(rules, line.position) ? (line.breeds ?? []).map((b) => b.position) : [null];

    breeds.forEach((breed) => {
      const keys = sexes.map((sex) => batchKeyFor(rules, line.position, breed, sex));
      // A group whose sexes go to different batches is named by sex ("Ternero · machos").
      const bySex = new Set(keys).size > 1;

      sexes.forEach((sex, i) => {
        const key = keys[i];
        const label = ruleLabel(line, bySex ? sex : 'ALL', breed);
        const batch = byKey.get(key) ?? { key, name: nameOf(key), isTransit: key === TRANSIT, rules: [] };

        if (!batch.rules.includes(label)) batch.rules.push(label);
        byKey.set(key, batch);
      });
    });
  });

  return [...byKey.values()];
};

/**
 * The line of the order a caravan belongs to: the one it declares, or the only one its sex admits.
 * Null when it cannot be told yet (no sex, or a sex that admits several lines and none chosen).
 */
export const lineOfRow = (row: ReceptionRow, troop: ReceptionTroopContext): { position: number; sex: AnimalSexCode } | null => {
  const sex = (row.sex || troop.inheritedSex) as AnimalSexCode | null;

  if (!sex) return null;

  if (row.category_position !== '') return { position: Number(row.category_position), sex };

  const admitting = categoriesAdmitting(troop.categories, sex);

  return admitting.length === 1 ? { position: admitting[0].position, sex } : null;
};

/** The batch a caravan goes to (by its line, breed and sex), or null while its line cannot be told. */
export const batchKeyOfRow = (row: ReceptionRow, troop: ReceptionTroopContext, rules: DestinationRule[]): BatchKey | null => {
  const line = lineOfRow(row, troop);

  return line ? batchKeyFor(rules, line.position, row.breed_position === '' ? null : Number(row.breed_position), line.sex) : null;
};

/** The key as the server takes it: the transit batch goes without id (the reception creates it if needed). */
export const batchIdOfKey = (key: BatchKey): number | null => (key === TRANSIT ? null : key);
