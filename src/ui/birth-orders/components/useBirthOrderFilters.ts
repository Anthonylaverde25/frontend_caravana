import { useMemo, useState } from 'react';
import type { BirthOrderSummary, BirthOrderWithRoll } from '@/features/birth-orders/types';
import type { TransferOrderStatusFilterValue } from '@/ui/transfer-orders/components/TransferOrdersStatusFilter';
import { periodOf, sourcesOf } from './birthOrderFormat';

const matchesStatus = (order: BirthOrderSummary, filter: TransferOrderStatusFilterValue): boolean => {
	if (filter === 'ALL') return true;

	return filter === 'OPEN' ? order.is_open : order.status === filter;
};

const normalize = (value: string): string =>
	value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase();

/** Search, state and overdue filters of the birth orders, with the count of each state; both views share them. */
export function useBirthOrderFilters(orders: BirthOrderWithRoll[]) {
	const [status, setStatus] = useState<TransferOrderStatusFilterValue>('ALL');
	const [search, setSearch] = useState('');
	const [overdueOnly, setOverdueOnly] = useState(false);

	const counts = useMemo(() => {
		const result: Record<TransferOrderStatusFilterValue, number> = {
			ALL: orders.length,
			OPEN: 0,
			DRAFT: 0,
			ISSUED: 0,
			PARTIAL: 0,
			EXECUTED: 0,
			CLOSED_INCOMPLETE: 0,
			CANCELLED: 0
		};

		orders.forEach((order) => {
			result[order.status] += 1;

			if (order.is_open) result.OPEN += 1;
		});

		return result;
	}, [orders]);

	const visible = useMemo(() => {
		const term = normalize(search.trim());

		return orders.filter(
			(order) =>
				matchesStatus(order, status) &&
				(!overdueOnly || order.overdue_head_count > 0) &&
				(term === '' ||
					[order.code, sourcesOf(order), periodOf(order), order.responsable ?? ''].some((text) =>
						normalize(text).includes(term)
					))
		);
	}, [orders, status, search, overdueOnly]);

	return {
		status,
		setStatus,
		search,
		setSearch,
		overdueOnly,
		toggleOverdue: () => setOverdueOnly((value) => !value),
		withOverdue: useMemo(() => orders.filter((order) => order.overdue_head_count > 0).length, [orders]),
		counts,
		visible,
		reset: () => {
			setStatus('ALL');
			setSearch('');
			setOverdueOnly(false);
		}
	};
}
