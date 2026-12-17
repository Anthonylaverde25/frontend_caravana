import { useMemo, useState } from 'react';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';

const ALL = 'all';
const NO_BATCH = 'Sin Lote';
const NO_CATEGORY = 'Sin Categoría';

const uniqueSorted = (values: string[]): string[] => Array.from(new Set(values)).sort();

/** Filter bar state of the reproductive board and the pregnant females it leaves, grouped by batch. */
export function useGestationFilters(gestatingCaravans: Caravan[]) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStage, setSelectedStage] = useState(ALL);
  const [selectedBatch, setSelectedBatch] = useState(ALL);
  const [selectedCategory, setSelectedCategory] = useState(ALL);
  const [filterBarExpanded, setFilterBarExpanded] = useState(true);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStage(ALL);
    setSelectedBatch(ALL);
    setSelectedCategory(ALL);
  };

  const batches = useMemo(
    () => uniqueSorted(gestatingCaravans.map((c) => String(c.batch_name || NO_BATCH))),
    [gestatingCaravans]
  );
  const categories = useMemo(
    () => uniqueSorted(gestatingCaravans.map((c) => String(c.category || NO_CATEGORY))),
    [gestatingCaravans]
  );

  const filteredAnimals = useMemo(() => {
    const term = searchQuery.toLowerCase();

    return gestatingCaravans.filter((animal) => {
      const matchesSearch = [animal.identification, animal.category, animal.batch_name].some((text) =>
        (text || '').toLowerCase().includes(term)
      );

      return (
        matchesSearch &&
        (selectedStage === ALL || animal.active_gestation?.gestation_stage === selectedStage) &&
        (selectedBatch === ALL || (animal.batch_name || NO_BATCH) === selectedBatch) &&
        (selectedCategory === ALL || (animal.category || NO_CATEGORY) === selectedCategory)
      );
    });
  }, [gestatingCaravans, searchQuery, selectedStage, selectedBatch, selectedCategory]);

  const groupedAnimals = useMemo(() => {
    const groups: Record<string, Caravan[]> = {};
    filteredAnimals.forEach((c) => {
      (groups[c.batch_name || NO_BATCH] ??= []).push(c);
    });

    return groups;
  }, [filteredAnimals]);

  return {
    filteredAnimals,
    groupedAnimals,
    toggleFilterBar: () => setFilterBarExpanded((expanded) => !expanded),
    /** Exactly what GestationFilterBar takes. */
    filterBar: {
      searchQuery,
      setSearchQuery,
      selectedStage,
      setSelectedStage,
      selectedBatch,
      setSelectedBatch,
      selectedCategory,
      setSelectedCategory,
      batches,
      categories,
      filterBarExpanded,
      handleResetFilters
    }
  };
}
