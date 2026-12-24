import React from 'react';
import SegmentedFilter from '@/components/segmented-filter/SegmentedFilter';
import { KIND_LABELS, PendingOrderKind } from '../pendingOrders';

export type PendingOrdersFilterValue = PendingOrderKind | 'ALL';

interface PendingOrdersFilterProps {
	value: PendingOrdersFilterValue;
	onChange: (value: PendingOrdersFilterValue) => void;
	counts: Record<PendingOrdersFilterValue, number>;
}

const ORDER: PendingOrdersFilterValue[] = ['ALL', 'ENTRY', 'EXIT', 'TRANSFER', 'SERVICE', 'BIRTH', 'WEANING'];

const plural: Record<PendingOrderKind, string> = {
	ENTRY: 'Ingresos',
	EXIT: 'Egresos',
	TRANSFER: 'Traslados',
	SERVICE: 'Servicios',
	BIRTH: 'Pariciones',
	WEANING: 'Destetes'
};

/** Segmented pills with their counts, as in the order trays. */
export const PendingOrdersFilter: React.FC<PendingOrdersFilterProps> = ({ value, onChange, counts }) => {
	return (
		<SegmentedFilter
			options={ORDER.map((id) => ({
				id,
				label: id === 'ALL' ? 'Todas' : plural[id],
				count: counts[id] ?? 0,
				ariaLabel: id === 'ALL' ? 'Todas' : KIND_LABELS[id]
			}))}
			value={value}
			onChange={onChange}
		/>
	);
};

export default PendingOrdersFilter;
