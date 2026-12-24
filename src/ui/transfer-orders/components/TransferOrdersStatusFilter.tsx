import React from 'react';
import SegmentedFilter from '@/components/segmented-filter/SegmentedFilter';
import { TRANSFER_ORDER_STATUS_LABELS, TransferOrderStatus } from '@/features/transfer-orders/types';

export type TransferOrderStatusFilterValue = TransferOrderStatus | 'ALL' | 'OPEN';

interface TransferOrdersStatusFilterProps {
  value: TransferOrderStatusFilterValue;
  onChange: (value: TransferOrderStatusFilterValue) => void;
  counts: Record<TransferOrderStatusFilterValue, number>;
}

const ORDER: TransferOrderStatusFilterValue[] = [
  'ALL',
  'OPEN',
  'DRAFT',
  'ISSUED',
  'PARTIAL',
  'EXECUTED',
  'CLOSED_INCOMPLETE',
  'CANCELLED'
];

/**
 * Segmented pills, one per state, each with its count. "Abiertas" groups the two states that
 * still commit animals — the ones somebody has to act on. Drafts commit nothing, so they have a
 * pill of their own and are not "open".
 */
export const TransferOrdersStatusFilter: React.FC<TransferOrdersStatusFilterProps> = ({ value, onChange, counts }) => {
  const labelOf = (id: TransferOrderStatusFilterValue): string =>
    id === 'ALL' ? 'Todas' : id === 'OPEN' ? 'Abiertas' : TRANSFER_ORDER_STATUS_LABELS[id];

  return (
    <SegmentedFilter
      options={ORDER.map((id) => ({ id, label: labelOf(id), count: counts[id] ?? 0 }))}
      value={value}
      onChange={onChange}
    />
  );
};

export default TransferOrdersStatusFilter;
