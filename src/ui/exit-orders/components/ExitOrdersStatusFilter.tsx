import React from 'react';
import SegmentedFilter from '@/components/segmented-filter/SegmentedFilter';
import { EXIT_ORDER_STATUS_LABELS, ExitOrderStatus } from '@/features/exit-orders/types';

export type ExitOrderFilterValue = ExitOrderStatus | 'ALL' | 'OPEN' | 'WITHOUT_DTE';

interface ExitOrdersStatusFilterProps {
	value: ExitOrderFilterValue;
	onChange: (value: ExitOrderFilterValue) => void;
	counts: Record<ExitOrderFilterValue, number>;
}

const ORDER: ExitOrderFilterValue[] = [
	'ALL',
	'OPEN',
	'ISSUED',
	'PARTIAL',
	'EXECUTED',
	'CLOSED_INCOMPLETE',
	'CANCELLED',
	'WITHOUT_DTE'
];

const labelOf = (id: ExitOrderFilterValue): string =>
	id === 'ALL'
		? 'Todas'
		: id === 'OPEN'
			? 'Abiertas'
			: id === 'WITHOUT_DTE'
				? 'Sin DTE'
				: EXIT_ORDER_STATUS_LABELS[id];

/**
 * Segmented pills with their counts. "Abiertas" are the orders still waiting for a load; "Sin DTE"
 * the ones whose animals left without the document loaded.
 */
export const ExitOrdersStatusFilter: React.FC<ExitOrdersStatusFilterProps> = ({ value, onChange, counts }) => {
	return (
		<SegmentedFilter
			options={ORDER.map((id) => ({ id, label: labelOf(id), count: counts[id] ?? 0 }))}
			value={value}
			onChange={onChange}
		/>
	);
};

export default ExitOrdersStatusFilter;
