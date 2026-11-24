import type { EntryOrder, EntryOrderSummary } from '@/features/entry-orders/types';
import type { TroopSummaryItem } from './EntryTroopSummaryCard';
import { ageOf, breedsOf, formatDate, troopOf, yesNo } from './entryOrderFormat';

/**
 * "Novillito 3/6 · Torito 0/4 · 2 sin caravana": caravans received of each category, on the detail
 * of an order of several. Head received by count have no category until their caravans are
 * written: they are told apart, never left out.
 */
const receivedByCategoryOf = (order: EntryOrderSummary | EntryOrder): TroopSummaryItem[] => {
  const received = 'received_by_category' in order ? order.received_by_category : undefined;

  if (!received || order.status === 'DRAFT') return [];

  const uncaravaned = order.uncaravaned_count ?? 0;

  return [
    {
      label: 'Recibidas por categoría',
      value: [
        ...order.categories.map((c) => `${c.name} ${received.find((r) => r.position === c.position)?.received_count ?? 0}/${c.head_count ?? '—'}`),
        ...(uncaravaned > 0 ? [`${uncaravaned} sin caravana`] : [])
      ].join(' · ')
    }
  ];
};

/**
 * Where the animals go: the destination of each line and sex, and the transit batch for what has
 * none. A draft without destinations still shows the name its transit batch will take.
 */
const destinationItemsOf = (order: EntryOrderSummary | EntryOrder): TroopSummaryItem[] => {
  const items: TroopSummaryItem[] = [];

  if (order.destinations.length > 0) {
    items.push({
      label: 'Destino',
      // "·" already separates a rule's category, breed and sex: rules are separated by ";".
      value: order.destinations.map((d) => `${d.label} → ${d.batch.name ?? `Lote #${d.batch.id}`}`).join('; ')
    });
  }

  if (order.destinations.length === 0 && !order.batch) {
    items.push({ label: 'Destino', value: 'Se define al recibir' });
  } else if (order.needs_transit_batch || order.batch) {
    items.push({
      label: order.destinations.length > 0 && order.needs_transit_batch ? 'Sin destino → lote de tránsito' : 'Lote de tránsito',
      value: order.batch?.name ?? order.batch_name ?? 'Se crea al recibir, si hace falta'
    });
  }

  return items;
};

/**
 * A field the form no longer asks (condition, age, "sabe comer", tick vaccination): shown only when
 * an older order or a scanned sheet declared it.
 */
const declaredOnly = (label: string, value: string | null | undefined): TroopSummaryItem[] =>
  value != null ? [{ label, value }] : [];

/** The troop of a saved order as summary items: what the purchase declared. */
export const troopItemsOf = (order: EntryOrderSummary | EntryOrder): TroopSummaryItem[] => [
  { label: 'Proveedor', value: order.provider.name },
  { label: 'Establecimiento', value: `${order.farm.name ?? '—'}${order.farm.renspa ? ` · ${order.farm.renspa}` : ''}` },
  ...declaredOnly('Subasta', order.auction_number),
  ...destinationItemsOf(order),
  { label: 'Tropa', value: troopOf(order) },
  ...receivedByCategoryOf(order),
  { label: 'Razas', value: breedsOf(order) },
  ...declaredOnly('Estado', order.condition_label),
  ...declaredOnly('Edad', ageOf(order)),
  {
    label: 'Peso',
    value:
      order.estimated_weight == null
        ? 'Sin declarar'
        : `${order.estimated_weight} kg${order.min_weight != null || order.max_weight != null ? ` (${order.min_weight ?? '—'}–${order.max_weight ?? '—'})` : ''}`
  },
  { label: 'Desbaste', value: order.shrink_percent != null ? `${order.shrink_percent} %` : 'Sin declarar' },
  ...declaredOnly('Sabe comer', order.knows_to_eat != null ? yesNo(order.knows_to_eat) : null),
  ...declaredOnly('Garrapata (vacunado)', order.tick_vaccinated != null ? yesNo(order.tick_vaccinated) : null),
  { label: 'Fecha de compra', value: formatDate(order.purchase_date) }
];
