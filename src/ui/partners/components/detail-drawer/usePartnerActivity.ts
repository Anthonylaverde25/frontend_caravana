import { useMemo } from 'react';
import type { FiscalDocument } from '@/core/fiscal/domain/entities/FiscalDocument';
import type { Partner } from '@/core/partners/domain/entities/Partner';
import { useEntryOrders } from '@/features/entry-orders/hooks/useEntryOrders';
import { useExitOrders } from '@/features/exit-orders/hooks/useExitOrders';
import { useFiscalDocuments } from '@/features/fiscal/hooks/useFiscalDocuments';

/** A livestock order of the partner, in or out, as one line. */
export interface PartnerOrderLine {
	key: string;
	id: number;
	kind: 'entry' | 'exit';
	code: string;
	date: string;
	status: string;
	/** Head that really moved; the agreed ones while none did. */
	heads: number;
	moved: number;
}

export interface PartnerActivity {
	status: 'loading' | 'error' | 'ready';
	documents: FiscalDocument[];
	documentsCount: number;
	/** Null when none has an amount, e.g. only delivery notes. */
	documentsTotal: string | null;
	/** Newest first, the cancelled ones left out. */
	orders: PartnerOrderLine[];
	headsIn: number;
	headsOut: number;
	/** The last day something was invoiced or moved. */
	lastOn: string | null;
}

/** What the company did with a partner: its documents and its livestock orders, by what it sells or buys. */
export function usePartnerActivity(partner: Partner | null): PartnerActivity {
	const id = partner?.id;
	const documents = useFiscalDocuments(
		{ providerId: id, status: 'REGISTERED', page: 1 },
		Boolean(partner?.isSupplier())
	);
	const entries = useEntryOrders(Boolean(partner?.hasRole('SUPPLIER_LIVESTOCK')));
	const exits = useExitOrders(Boolean(partner?.hasRole('CUSTOMER_LIVESTOCK')));
	const page = partner?.isSupplier() ? documents.data : undefined;

	const orders = useMemo<PartnerOrderLine[]>(() => {
		const incoming = (entries.data ?? [])
			.filter((order) => order.provider.id === id && order.status !== 'CANCELLED')
			.map((order) => ({
				key: `entry-${order.id}`,
				id: order.id,
				kind: 'entry' as const,
				code: order.code,
				date: order.purchase_date,
				status: order.status_label,
				heads: order.received_count || (order.head_count ?? 0),
				moved: order.received_count
			}));
		const outgoing = (exits.data ?? [])
			.filter((order) => order.buyer?.id === id && order.status !== 'CANCELLED')
			.map((order) => ({
				key: `exit-${order.id}`,
				id: order.id,
				kind: 'exit' as const,
				code: order.code,
				date: order.exit_date,
				status: order.status_label,
				heads: order.exited_count || order.planned_head_count,
				moved: order.exited_count
			}));

		return [...incoming, ...outgoing].sort((a, b) => b.date.localeCompare(a.date));
	}, [entries.data, exits.data, id]);

	const queries = [documents, entries, exits];
	const movedOf = (kind: PartnerOrderLine['kind']) =>
		orders.filter((order) => order.kind === kind).reduce((total, order) => total + order.moved, 0);
	const days = [page?.data[0]?.issuedAt, orders.find((order) => order.moved > 0)?.date]
		.filter((day): day is string => Boolean(day))
		.map((day) => day.slice(0, 10))
		.sort();

	return {
		status: queries.some((q) => q.isLoading) ? 'loading' : queries.some((q) => q.isError) ? 'error' : 'ready',
		documents: page?.data ?? [],
		documentsCount: page?.total ?? 0,
		documentsTotal: page?.summary && page.summary.totals.count > 0 ? page.summary.totals.total : null,
		orders,
		headsIn: movedOf('entry'),
		headsOut: movedOf('exit'),
		lastOn: days.at(-1) ?? null
	};
}
