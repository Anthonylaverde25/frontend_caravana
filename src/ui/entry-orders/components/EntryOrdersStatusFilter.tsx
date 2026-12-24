import React from 'react';
import SegmentedFilter from '@/components/segmented-filter/SegmentedFilter';
import { ENTRY_ORDER_STATUS_LABELS, EntryOrderStatus } from '@/features/entry-orders/types';

/** A status, every order, or the ones with incidents still open or head without DTE (whatever their status). */
export type EntryOrderStatusFilterValue = EntryOrderStatus | 'ALL' | 'WITH_INCIDENTS' | 'WITHOUT_DTE';

const ORDER: EntryOrderStatusFilterValue[] = [
  'ALL',
  'AWAITING_DTE',
  'IN_TRANSIT',
  'RECEIVED',
  'DRAFT',
  'COMPLETED',
  'CLOSED_INCOMPLETE',
  'CANCELLED',
  'WITH_INCIDENTS',
  'WITHOUT_DTE'
];

const labelOf = (id: EntryOrderStatusFilterValue): string =>
  id === 'ALL' ? 'Todas' : id === 'WITH_INCIDENTS' ? 'Con novedades abiertas' : id === 'WITHOUT_DTE' ? 'Sin DTE' : ENTRY_ORDER_STATUS_LABELS[id];

interface EntryOrdersStatusFilterProps {
  value: EntryOrderStatusFilterValue;
  onChange: (value: EntryOrderStatusFilterValue) => void;
  counts: Record<EntryOrderStatusFilterValue, number>;
}

/**
 * Segmented pills, one per state, with "En espera de DTE", "En tránsito" and "Recibida · por
 * identificar" first: they are the piles somebody has to act on — a document, a truck, caravans
 * to write. The last two gather the orders with something to settle with the provider and the ones
 * whose head moved without the paper.
 */
export const EntryOrdersStatusFilter: React.FC<EntryOrdersStatusFilterProps> = ({ value, onChange, counts }) => {
  return (
    <SegmentedFilter
      options={ORDER.map((id) => ({ id, label: labelOf(id), count: counts[id] ?? 0 }))}
      value={value}
      onChange={onChange}
    />
  );
};

export default EntryOrdersStatusFilter;
