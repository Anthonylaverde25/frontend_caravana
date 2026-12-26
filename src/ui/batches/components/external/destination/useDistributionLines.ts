import { useMemo } from 'react';
import { useBreeds } from '@/features/breeds/hooks/useBreeds';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import type { DistributionLine } from '@/core/entry-orders/domain/rules/destinationCoverage';

type FormBreed = { breed_id?: number | null; color_id?: number | null; category_position?: number | null; head_count?: unknown };

const numberOrNull = (raw: unknown): number | null => {
  const value = raw === '' || raw == null ? null : Number(raw);

  return value != null && Number.isFinite(value) ? value : null;
};

/**
 * The category lines of the form as the distribution needs them: their number on the order, name,
 * sex (from the catalogue), head, and the breeds an animal of each may be of (the line's own and
 * the whole troop's, with their head when said). A line without a category yet is left out, and so
 * is a breed line without its breed.
 */
export function useDistributionLines(
  categories: { category_id?: number | null; head_count?: unknown }[] | undefined,
  breeds: FormBreed[] | undefined
): DistributionLine[] {
  const { data: catalogue = [] } = useAnimalCategories();
  const { data: breedCatalogue = [] } = useBreeds();

  // The form mutates its field arrays in place: the key is what tells a change apart.
  const key = JSON.stringify([
    (categories ?? []).map((line) => [line.category_id ?? null, line.head_count ?? null]),
    (breeds ?? []).map((b) => [b.breed_id ?? null, b.color_id ?? null, b.category_position ?? null, b.head_count ?? null])
  ]);

  return useMemo(() => {
    const [lines, breedLines] = JSON.parse(key) as [[number | null, unknown][], [number | null, number | null, number | null, unknown][]];

    const breedsOf = (position: number) =>
      breedLines.flatMap(([breedId, colorId, linePosition, rawHead], index) => {
        if (breedId == null || (linePosition != null && linePosition !== position)) return [];

        const breed = breedCatalogue.find((b) => b.id === breedId);
        const color = breed?.colors?.find((c) => c.id === colorId);

        return [
          {
            position: index + 1,
            label: [breed?.name ?? `Raza ${String.fromCharCode(65 + index)}`, color?.name].filter(Boolean).join(' '),
            headCount: linePosition != null ? numberOrNull(rawHead) : null,
            key: `${breedId}:${colorId ?? '-'}`
          }
        ];
      });

    return lines.flatMap(([categoryId, rawHead], index) => {
      if (categoryId == null) return [];

      const category = catalogue.find((c) => c.id === categoryId);

      return [
        {
          position: index + 1,
          categoryName: category?.name ?? `Categoría ${index + 1}`,
          categorySex: category?.sex ?? null,
          headCount: numberOrNull(rawHead),
          breeds: breedsOf(index + 1),
          key: String(categoryId)
        }
      ];
    });
  }, [key, catalogue, breedCatalogue]);
}
