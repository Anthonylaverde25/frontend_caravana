import { useMemo } from 'react';
import { usePartners } from '@/features/partners/hooks/usePartners';
import { useFarms } from '@/features/partners/hooks/useFarms';
import { useAnimalCategories } from '@/features/categories/hooks/useAnimalCategories';
import { useBreeds } from '@/features/breeds/hooks/useBreeds';
import { useOwnActiveBatches } from '@/features/batches/hooks/useOwnActiveBatches';
import { useEmployeeOptions } from '@/features/employees/hooks/useEmployeeOptions';
import { SEX_COMPOSITION_LABELS } from '@/features/entry-orders/types';
import { inheritedSexOf, needsCategoryPerAnimal } from '@/core/entry-orders/domain/rules/categoryLines';
import { headCountOf, type ExternalBatchFormValues } from '@/ui/batches/components/external/externalBatchSchema';
import type { TroopSummaryItem } from '../components/EntryTroopSummaryCard';
import type { ReceptionTroopContext } from '@/core/entry-orders/domain/entities/ReceptionRow';
import { formatDate } from '../components/entryOrderFormat';
import { LIVESTOCK_SELLERS } from '@/core/partners/domain/entities/PartnerRole';

export interface TroopDetailSection {
  title: string;
  items: TroopSummaryItem[];
}

export interface DeclaredTroopSummary {
  headline: string;
  headCount: number;
  providerName: string;
  destinationLabel: string;
  sections: TroopDetailSection[];
  observations?: string;
}

function buildWeightItem(values: ExternalBatchFormValues): TroopSummaryItem {
  const rangeText =
    values.min_weight != null || values.max_weight != null ? `${values.min_weight ?? '—'}–${values.max_weight ?? '—'}` : null;

  if (values.estimated_weight == null) {
    return {
      // Registering, the weight is taken at the chute, on the caravan grid.
      label: 'Peso',
      value: rangeText ? `${rangeText} kg` : 'Se pesa en la manga'
    };
  }

  return {
    label: 'Peso',
    value: `${values.estimated_weight} kg${rangeText ? ` (${rangeText})` : ''}`
  };
}

/**
 * A troop declared in the form but not saved yet, as the confirmation shows it: the ids resolved
 * to names, essential strip fields (provider and destination batch), full sectioned details for
 * the drawer, and what the reception grid needs. Names still loading show as "…"; nothing is guessed.
 */
export function useDeclaredTroop(values: ExternalBatchFormValues | null) {
  const { data: suppliers = [] } = usePartners(LIVESTOCK_SELLERS);
  const { data: farms = [] } = useFarms(values?.provider_id);
  const { data: categories = [] } = useAnimalCategories();
  const { data: breeds = [] } = useBreeds();
  const { batches: ownBatches } = useOwnActiveBatches();
  const { data: employees = [] } = useEmployeeOptions();

  return useMemo(() => {
    if (!values) return null;

    const provider = suppliers.find((s) => s.id === values.provider_id);
    const farm = farms.find((f) => f.id === values.farm_id);
    const categoryLines = values.categories.map((line, index) => {
      const category = categories.find((c) => c.id === line.category_id);

      return { position: index + 1, name: category?.name ?? '…', sex: (category?.sex ?? null) as 'M' | 'H' | 'BOTH' | null, head: line.head_count };
    });
    const bought = categoryLines.map((c) => `${c.head} ${c.name}`).join(' + ');
    const breedLines = values.breeds.map((line, index) => {
      const breed = breeds.find((b) => b.id === line.breed_id);
      const color = breed?.colors?.find((c) => c.id === line.color_id);

      return {
        position: index + 1,
        letter: String.fromCharCode(65 + index),
        label: [breed?.name ?? '…', color?.name].filter(Boolean).join(' '),
        breedName: breed?.name ?? '…',
        colorName: color?.name ?? null,
        // The category line it was bought for (null: the whole troop): its breeds come first.
        categoryPosition: line.category_position ?? null
      };
    });
    const sexes =
      values.sex_composition === 'MIXED'
        ? values.male_count != null && values.female_count != null
          ? `${values.male_count} machos y ${values.female_count} hembras`
          : 'Machos y hembras se ven al recibir'
        : SEX_COMPOSITION_LABELS[values.sex_composition];
    const transitName = values.batch_name_mode === 'AUTO' ? `${values.auction_number}-(N° de orden)` : values.batch_name;
    const batchName = (id: number) => ownBatches.find((b) => b.id === id)?.name ?? '…';
    const destination =
      values.destination_mode === 'SAME' && values.same_batch_id != null
        ? batchName(values.same_batch_id)
        : values.destination_mode === 'DISTRIBUTE' && values.destinations.length > 0
          ? values.destinations
              .map((d) => {
                const line = categoryLines.find((c) => c.position === d.category_position);
                const breed = d.breed_position != null ? ` · ${breedLines[d.breed_position - 1]?.label ?? '…'}` : '';
                const sex = d.sex_scope === 'M' ? ' · machos' : d.sex_scope === 'H' ? ' · hembras' : '';

                return `${line?.name ?? '…'}${breed}${sex} → ${batchName(d.destination_batch_id)}`;
              })
              .join('; ')
          : null;

    const totalHeads = headCountOf(values.categories);
    const troopHeadline = `${categoryLines.length > 1 ? `${totalHeads} cab. (${bought})` : bought} · ${sexes}`;
    const providerLabel = provider?.name ?? '…';
    const farmLabel = farm ? `${farm.name}${farm.renspa ? ` · ${farm.renspa}` : ''}` : '…';
    const destinationItems: TroopSummaryItem[] = [
      ...(destination ? [{ label: 'Destino', value: destination }] : []),
      ...(values.needs_transit_batch
        ? [{ label: destination ? 'Sin destino → lote de tránsito' : 'Lote de tránsito', value: transitName }]
        : [])
    ];

    const destinationLabel =
      destination && values.needs_transit_batch
        ? `${destination} · Tránsito: ${transitName}`
        : destination ?? (values.needs_transit_batch ? `${transitName} (tránsito)` : 'Sin definir');

    const sections: TroopDetailSection[] = [
      {
        title: 'Origen y compra',
        items: [
          { label: 'Proveedor', value: providerLabel },
          { label: 'Establecimiento', value: farmLabel },
          { label: 'Subasta', value: values.auction_number || 'No' },
          { label: 'Fecha de compra', value: formatDate(values.purchase_date) },
          {
            label: 'Responsable',
            value:
              (values.employee_id != null ? employees.find((emp) => emp.id === values.employee_id)?.name : null) ??
              (values.responsable.trim() || 'Sin asignar')
          }
        ]
      },
      {
        title: 'Composición y razas',
        items: [
          { label: 'Tropa', value: troopHeadline },
          { label: 'Razas', value: breedLines.map((b) => `${b.letter} · ${b.label}`).join(', ') }
        ]
      },
      {
        title: 'Peso',
        items: [
          buildWeightItem(values),
          { label: 'Desbaste', value: values.shrink_percent != null ? `${values.shrink_percent} %` : 'Sin declarar' }
        ]
      },
      {
        title: 'Destino',
        items: destinationItems.length > 0 ? destinationItems : [{ label: 'Destino', value: 'Sin definir' }]
      }
    ];

    const summary: DeclaredTroopSummary = {
      headline: troopHeadline,
      headCount: totalHeads,
      providerName: providerLabel,
      destinationLabel,
      sections,
      observations: values.observations.trim() || undefined
    };

    const context: ReceptionTroopContext = {
      isMixed: values.sex_composition === 'MIXED',
      breeds: breedLines,
      categories: categoryLines,
      // While a category is still loading its sex is unknown: the column is shown rather than hidden.
      needsCategory: categoryLines.some((c) => c.sex == null) ? categoryLines.length > 1 : needsCategoryPerAnimal(categoryLines, values.sex_composition),
      inheritedSex: inheritedSexOf(values.sex_composition),
      minWeight: values.min_weight,
      maxWeight: values.max_weight
    };

    return { summary, context };
  }, [values, suppliers, farms, categories, breeds, ownBatches, employees]);
}
