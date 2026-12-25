import { Typography } from '@mui/material';
import { DrawerList, DrawerRow } from '@/components/detail-drawer/DrawerList';
import type { FiscalDocument } from '@/core/fiscal/domain/entities/FiscalDocument';
import { formatDate, formatMoney } from '@/core/stock/domain/rules/quantityFormat';
import type { PartnerActivity, PartnerOrderLine } from './usePartnerActivity';

export interface PartnerMovementLinks {
	onOpenDocument: (id: number) => void;
	onOpenOrder: (order: PartnerOrderLine) => void;
}

interface PartnerDrawerMovementsTabProps extends PartnerMovementLinks {
	activity: PartnerActivity;
	/** How many of each to show; the full record has the rest. */
	limit: number;
	/** Draws each order's part of the head, when there are several. */
	withShare?: boolean;
}

const linesLabel = (count: number) => `${count} ${count === 1 ? 'renglón' : 'renglones'}`;

/** A credit note takes from what was bought; a delivery note without prices has no amount. */
const amountOf = (document: FiscalDocument) =>
	document.totalAmount === null
		? 'Sin importe'
		: `${document.type.sign < 0 ? '−' : ''}${formatMoney(document.totalAmount)}`;

/** The documents and livestock orders of the partner, newest first; each one opens its record. */
export default function PartnerDrawerMovementsTab({
	activity,
	limit,
	withShare = false,
	onOpenDocument,
	onOpenOrder
}: PartnerDrawerMovementsTabProps) {
	const { status, documents, orders } = activity;
	const totalHeads = orders.reduce((total, order) => total + order.heads, 0);

	if (status === 'loading') {
		return <Typography sx={{ py: 1, fontSize: 'data', color: 'text.secondary' }}>Cargando movimientos…</Typography>;
	}

	if (documents.length === 0 && orders.length === 0) {
		return (
			<Typography sx={{ py: 1, fontSize: 'data', color: 'text.secondary' }}>
				{status === 'error'
					? 'No se pudieron leer sus comprobantes ni sus órdenes.'
					: 'Todavía no tiene comprobantes ni órdenes.'}
			</Typography>
		);
	}

	return (
		<>
			{documents.length > 0 && (
				<DrawerList
					title={documents.length > limit ? 'Últimos comprobantes' : 'Comprobantes'}
					unit="importe"
				>
					{documents.slice(0, limit).map((document) => (
						<DrawerRow
							key={document.id}
							name={document.label}
							detail={`${formatDate(document.issuedAt)} · ${linesLabel(document.linesCount)}`}
							value={amountOf(document)}
							onClick={() => onOpenDocument(document.id)}
						/>
					))}
				</DrawerList>
			)}
			{orders.length > 0 && (
				<DrawerList
					title={orders.length > limit ? 'Últimas órdenes' : 'Órdenes'}
					unit="cabezas"
				>
					{orders.slice(0, limit).map((order) => (
						<DrawerRow
							key={order.key}
							name={order.code}
							detail={`${order.kind === 'entry' ? 'Ingreso' : 'Egreso'} · ${formatDate(order.date)} · ${order.status}`}
							value={order.heads.toLocaleString('es-AR')}
							share={
								withShare && orders.length > 1 && totalHeads > 0 ? order.heads / totalHeads : undefined
							}
							onClick={() => onOpenOrder(order)}
						/>
					))}
				</DrawerList>
			)}
		</>
	);
}
