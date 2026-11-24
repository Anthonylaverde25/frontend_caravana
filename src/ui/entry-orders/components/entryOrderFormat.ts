import type { EntryOrderSummary, ReceptionMethod } from '@/features/entry-orders/types';

export { formatDate, formatDateTime, useTransferOrderTableStyles as useEntryOrderTableStyles } from '@/ui/transfer-orders/components/transferOrderFormat';

/** How a DTE is named on screen: "DTE 0123", or "Sin DTE" while its paper is still to come. */
export const dteLabel = (dte: { dte_number: string | null }): string => (dte.dte_number ? `DTE ${dte.dte_number}` : 'Sin DTE');

/** "Juan Pérez · La Porteña". */
export const originOf = (order: EntryOrderSummary): string =>
  [order.provider.name, order.farm.name].filter(Boolean).join(' · ') || '—';

/** "6 Novillito + 4 Torito"; the label of each category line. */
export const categoriesOf = (order: Pick<EntryOrderSummary, 'categories'>): string =>
  order.categories.map((c) => c.label).join(' + ');

/**
 * "40 Ternero · 25 machos y 15 hembras", or with several categories "15 cab. (6 Novillito + 4 Torito +
 * 5 Vaquillona) · 10 machos y 5 hembras"; what a draft has declared so far, or "Sin declarar".
 */
export const troopOf = (order: EntryOrderSummary): string => {
  if (order.categories.length === 0 && order.sex_composition == null) return 'Sin declarar';

  const sexes =
    order.sex_composition === 'MIXED' && order.male_count != null && order.female_count != null
      ? `${order.male_count} ${order.male_count === 1 ? 'macho' : 'machos'} y ${order.female_count} ${order.female_count === 1 ? 'hembra' : 'hembras'}`
      : order.sex_composition === 'MIXED'
        ? 'machos y hembras se ven al recibir'
        : order.sex_composition_label;
  const bought =
    order.categories.length > 1 && order.head_count != null ? `${order.head_count} cab. (${categoriesOf(order)})` : categoriesOf(order);

  return [bought, sexes].filter(Boolean).join(' · ');
};

/** Of calves of several breeds: "2 machos y 3 hembras", "machos", "hembras"; null when not said. */
const breedSexOf = (male: number | null | undefined, female: number | null | undefined): string | null => {
  if (male == null || female == null) return null;
  if (female === 0) return 'machos';
  if (male === 0) return 'hembras';

  return `${male} ${male === 1 ? 'macho' : 'machos'} y ${female} ${female === 1 ? 'hembra' : 'hembras'}`;
};

/** "A · Braford Colorado, B · Brangus Negro"; calves split by breed: "A · 5 Angus: 2 machos y 3 hembras". */
export const breedsOf = (order: EntryOrderSummary): string =>
  order.breeds
    .map((b) => {
      // With a single category every breed is of it: naming it says nothing.
      const of =
        b.category_position != null && order.categories.length > 1
          ? order.categories.find((c) => c.position === b.category_position)?.name
          : null;
      const sexes = breedSexOf(b.male_count, b.female_count);

      return `${b.letter} · ${b.head_count != null ? `${b.head_count} ` : ''}${b.label}${of ? ` (${of})` : ''}${sexes ? `: ${sexes}` : ''}`;
    })
    .join(', ') || '—';

/** "9/10 meses", or null. */
export const ageOf = (order: EntryOrderSummary): string | null => (order.age_range ? `${order.age_range} meses` : null);

export const yesNo = (value: boolean | null): string => (value == null ? 'Sin declarar' : value ? 'Sí' : 'No');

/**
 * Whether DTE and reception counters say anything about the order. A draft has not bought yet and
 * an order cancelled before its first DTE never expected one: "0 / 20 recibidas" is only noise.
 */
export const tracksReception = (order: Pick<EntryOrderSummary, 'status' | 'dte_count'>): boolean =>
  order.status !== 'DRAFT' && !(order.status === 'CANCELLED' && order.dte_count === 0);

/** A draft that already declares everything confirming the purchase needs. */
export const isTroopComplete = (order: EntryOrderSummary): boolean =>
  order.batch_name != null &&
  order.head_count != null &&
  order.categories.length > 0 &&
  order.sex_composition != null &&
  order.estimated_weight != null &&
  order.breeds.length > 0;

/** "1 cabeza", "3 cabezas". */
export const headsOf = (count: number): string => (count === 1 ? '1 cabeza' : `${count} cabezas`);

export const RECEPTION_METHOD_LABELS: Record<ReceptionMethod, string> = {
  MANUAL: 'a mano',
  SHEET: 'planilla ING-03',
  CHUTE: 'manga'
};

/** "1 caravana", "3 caravanas". */
export const caravansOf = (count: number): string => (count === 1 ? '1 caravana' : `${count} caravanas`);

/** The ING-02 document of an order. */
export const sheetUrl = (orderId: number): string => `/work-templates/ING-02?entryOrderId=${orderId}`;

export const normalize = (value: string): string => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Where the animals of an order go, in a few words: its single destination, how many own batches,
 * or its transit batch.
 */
export const destinationOf = (order: EntryOrderSummary): string => {
  const own = [...new Set(order.destinations.map((d) => d.batch.name ?? `Lote #${d.batch.id}`))];

  if (own.length === 1 && !order.needs_transit_batch) return own[0];

  if (own.length > 1 && !order.needs_transit_batch) return `${own.length} lotes propios`;

  if (own.length > 0)
    return `${own.length === 1 ? own[0] : `${own.length} lotes`} + ${order.batch?.name ?? order.batch_name ?? 'tránsito'}`;

  // Without destination nor transit batch yet, the reception decides.
  return order.batch?.name ?? order.batch_name ?? 'Se define al recibir';
};

export const destinationCaptionOf = (order: EntryOrderSummary): string => {
  if (order.destinations.length === 0) return order.batch ? 'Lote de tránsito' : order.status === 'DRAFT' ? 'Borrador' : 'En la recepción';

  if (!order.needs_transit_batch) return 'Destino propio';

  return order.batch ? 'Propio + tránsito' : 'Propio + el resto al recibir';
};
