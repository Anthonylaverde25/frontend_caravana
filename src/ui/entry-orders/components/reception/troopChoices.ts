import { categoriesAdmitting } from '@/features/entry-orders/categoryLines';
import type { ReceptionRow, ReceptionTroopContext } from './useReceptionRows';

const SEX_WORD = { M: 'Macho', H: 'Hembra' } as const;

/**
 * What a caravan can say about its sex, category, breed and coat, given the order: each one is
 * either fixed by the order (`fixed`, shown and not asked) or chosen among `options`. Breed and coat
 * are chosen apart — first the breed, then the coats the order has for it — and together name one
 * breed line of the order.
 */
export const troopChoicesOf = (row: ReceptionRow, troop: ReceptionTroopContext) => {
  const sex = row.sex || troop.inheritedSex;
  const line = troop.breeds.find((b) => b.position === row.breed_position);
  const categories = sex ? categoriesAdmitting(troop.categories, sex) : troop.categories;
  // The category line of the caravan, when it can be told: the one it says, or the only one its sex admits.
  const linePosition = row.category_position !== '' ? Number(row.category_position) : categories.length === 1 ? categories[0].position : null;
  const applies = (b: ReceptionTroopContext['breeds'][number]) => b.categoryPosition == null || linePosition == null || b.categoryPosition === linePosition;
  // The breeds of the caravan's own category come first; the others stay, marked, for what really came.
  const ownNames = [...new Set(troop.breeds.filter(applies).map((b) => b.breedName))];
  const breedNames = [...new Set([...ownNames, ...troop.breeds.map((b) => b.breedName)])];
  const categoryNameOf = (position: number | null | undefined) => troop.categories.find((c) => c.position === position)?.name;
  const otherLabel = (name: string) => {
    const of = troop.breeds.find((b) => b.breedName === name && !applies(b))?.categoryPosition;

    return !ownNames.includes(name) && of != null ? `${name} (de ${categoryNameOf(of) ?? `cat. ${of}`})` : name;
  };
  // A category with one breed of its own: the caravan is of it unless said otherwise.
  const breedName = line?.breedName ?? (row.breed_name || (ownNames.length === 1 ? ownNames[0] : breedNames.length === 1 ? breedNames[0] : ''));
  const coats = troop.breeds.filter((b) => b.breedName === breedName && (applies(b) || !ownNames.includes(breedName)));

  return {
    sex: troop.isMixed ? { options: (['M', 'H'] as const).map((value) => ({ value, label: SEX_WORD[value] })) } : { fixed: troop.inheritedSex ? SEX_WORD[troop.inheritedSex] : '—' },
    // Without CAT per animal, the category follows from the sex: one per sex at most.
    category:
      troop.needsCategory && categories.length > 1
        ? { options: categories.map((c) => ({ value: c.position, label: c.name ?? String(c.position) })) }
        : { fixed: categories.length === 1 ? (categories[0].name ?? '—') : sex ? '—' : 'Según el sexo' },
    breed: breedNames.length > 1 ? { options: breedNames.map((name) => ({ value: name, label: otherLabel(name) })), value: breedName } : { fixed: breedNames[0] ?? 'Sin declarar' },
    coat:
      coats.length > 1
        ? { options: coats.map((c) => ({ value: c.position, label: c.colorName ?? 'Sin pelaje' })) }
        : { fixed: coats.length === 1 ? (coats[0].colorName ?? '—') : '—' }
  };
};

/**
 * Choosing a breed: its only line when the order has it in one coat; otherwise the coat is still
 * to choose. The same breed bought for two categories ("Angus" for the heifers and for the calves)
 * is the line of the caravan's own category (`linePosition`), when it can be told.
 */
export const breedPatchOf = (troop: ReceptionTroopContext, name: string, linePosition?: number | null): Partial<ReceptionRow> => {
  const lines = troop.breeds.filter((b) => b.breedName === name);
  const own = linePosition != null ? lines.filter((b) => b.categoryPosition == null || b.categoryPosition === linePosition) : [];
  const line = lines.length === 1 ? lines[0] : own.length === 1 ? own[0] : null;

  return { breed_name: name, breed_position: line ? line.position : '' };
};
