import { usePartners } from '@/features/partners/hooks/usePartners';
import { useFarms } from '@/features/partners/hooks/useFarms';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import { useBreeds } from '@/features/breeds/hooks/useBreeds';
import { usePurchaseDestinationBatches } from '@/features/batches/hooks/usePurchaseDestinationBatches';
import { LIVESTOCK_SELLERS } from '@/core/partners/domain/entities/PartnerRole';
import { formatDate } from '@/ui/entry-orders/components/entryOrderFormat';
import { headCountOf } from '../externalBatchSchema';
import type { ExternalBatchForm, ExternalSectionId } from '../externalFormParts';

/** Something confirming still needs, and the section that holds it. */
export interface MissingItem {
  label: string;
  section: ExternalSectionId;
}

export interface OrderFormSummary {
  providerName: string | null;
  farmLabel: string | null;
  purchaseDate: string | null;
  /** "5 Vaquillona", one per declared line. */
  troopLines: string[];
  headCount: number;
  /** "todas hembras", "6 machos y 4 hembras"; null while it is seen at the chute. */
  sexes: string | null;
  breeds: string[];
  weightPerHead: number | null;
  /** Head times the approximate weight, in kg; null until both are known. */
  totalWeight: number | null;
  shrinkPercent: number | null;
  destination: string;
  missing: MissingItem[];
}

const numberOf = (value: unknown): number | null =>
  value === '' || value == null || Number.isNaN(Number(value)) ? null : Number(value);

const sexesOf = (composition: unknown, males: number | null, females: number | null): string | null => {
  if (composition === 'MALE') return 'todos machos';
  if (composition === 'FEMALE') return 'todas hembras';
  if (composition === 'MIXED' && males != null && females != null)
    return `${males} ${males === 1 ? 'macho' : 'machos'} y ${females} ${females === 1 ? 'hembra' : 'hembras'}`;

  return composition === 'MIXED' ? 'sexo al recibir' : null;
};

/**
 * The purchase as the form holds it right now, names resolved, for the live summary beside the
 * form: what is declared and what confirming still needs. It only reads the form: nothing is
 * inferred, and a name still loading shows as missing rather than guessed.
 */
export function useOrderFormSummary(form: ExternalBatchForm, atReception: boolean): OrderFormSummary {
  const { watch } = form;
  const values = watch();
  const providerId = numberOf(values.provider_id) ?? undefined;
  const { data: providers = [] } = usePartners(LIVESTOCK_SELLERS);
  const { data: farms = [] } = useFarms(providerId);
  const { data: categories = [] } = useAnimalCategories();
  const { data: breeds = [] } = useBreeds();
  const { batches } = usePurchaseDestinationBatches();

  const provider = providers.find((p) => p.id === providerId);
  const farm = farms.find((f) => f.id === numberOf(values.farm_id));
  const lines = values.categories ?? [];
  const breedLines = values.breeds ?? [];
  const headCount = headCountOf(lines);
  const weightPerHead = atReception ? null : numberOf(values.estimated_weight);

  const troopLines = lines
    .map((line) => ({ name: categories.find((c) => c.id === line.category_id)?.name, head: numberOf(line.head_count) }))
    .filter((line) => line.name)
    .map((line) => `${line.head ?? '—'} ${line.name}`);

  const breedLabels = breedLines
    .map((line, i) => {
      const breed = breeds.find((b) => b.id === line.breed_id);
      const color = breed?.colors?.find((c) => c.id === line.color_id);

      return breed ? `${String.fromCharCode(65 + i)} · ${[breed.name, color?.name].filter(Boolean).join(' ')}` : null;
    })
    .filter((label): label is string => label != null);

  const sameBatch = batches.find((b) => b.id === values.same_batch_id);
  const ruleCount = (values.destinations ?? []).length;
  const destination =
    values.destination_mode === 'SAME'
      ? (sameBatch?.name ?? 'Lote único sin elegir')
      : values.destination_mode === 'DISTRIBUTE'
        ? ruleCount === 0
          ? 'Por categoría, sin distribuir'
          : `Por categoría · ${ruleCount} ${ruleCount === 1 ? 'destino' : 'destinos'}`
        : atReception
          ? 'Asignar después (tránsito)'
          : 'Se define al recibir';

  const missing: MissingItem[] = [];
  const need = (when: boolean, label: string, section: ExternalSectionId) => when && missing.push({ label, section });

  need(providerId == null, 'Proveedor', 'origin');
  need(numberOf(values.farm_id) == null, 'Establecimiento', 'origin');
  need(!values.purchase_date, 'Fecha de compra', 'origin');
  need(lines.length === 0 || lines.some((l) => l.category_id == null), 'Categoría de cada línea', 'troop');
  need(lines.some((l) => (numberOf(l.head_count) ?? 0) < 1), 'Cabezas de cada categoría', 'troop');
  need(breedLines.length === 0 || breedLines.some((b) => b.breed_id == null), 'Raza', 'breeds');
  need(!atReception && weightPerHead == null, 'Peso aproximado', 'weight');
  need(values.destination_mode === 'SAME' && values.same_batch_id == null, 'Lote destino', 'destination');

  return {
    providerName: provider?.name ?? null,
    farmLabel: farm ? `${farm.name}${farm.renspa ? ` · RENSPA ${farm.renspa}` : ''}` : null,
    purchaseDate: values.purchase_date ? formatDate(values.purchase_date) : null,
    troopLines,
    headCount,
    sexes: sexesOf(values.sex_composition, numberOf(values.male_count), numberOf(values.female_count)),
    breeds: breedLabels,
    weightPerHead,
    totalWeight: weightPerHead != null && headCount > 0 ? weightPerHead * headCount : null,
    shrinkPercent: numberOf(values.shrink_percent),
    destination,
    missing
  };
}
