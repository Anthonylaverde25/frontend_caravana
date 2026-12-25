import { Typography } from '@mui/material';
import { DrawerList, DrawerRow } from '@/components/detail-drawer/DrawerList';
import type { ItemDetail } from '@/core/items/domain/entities/Item';
import type { KardexRow } from '@/core/stock/domain/entities/ItemStock';
import { formatDate, formatMoney, formatQuantity } from '@/core/stock/domain/rules/quantityFormat';
import { useItemKardex } from '@/features/stock/hooks/useItemStock';

const SHOWN = 10;

interface ItemDrawerMovementsTabProps {
	item: ItemDetail;
	onOpenOperation: (documentId: number) => void;
	onOpenDocument: (fiscalDocumentId: number) => void;
}

/** "+200", "−300"; a valuation moves money, not units. */
function movedText(row: KardexRow): string {
	if (row.direction === 0) return `${row.documentType === 'PRICE_CREDIT' ? '−' : '+'}${formatMoney(row.totalCost)}`;

	return `${row.direction > 0 ? '+' : '−'}${formatQuantity(row.quantity)}`;
}

/** What entered and left the warehouse, or the last purchase from each provider when it keeps no stock. */
export default function ItemDrawerMovementsTab(props: ItemDrawerMovementsTabProps) {
	return props.item.trackStock ? <StockMovements {...props} /> : <LastPurchases {...props} />;
}

function StockMovements({ item, onOpenOperation }: ItemDrawerMovementsTabProps) {
	const { data, isLoading, isError } = useItemKardex(item.id, { page: 1 });
	const rows = data?.data ?? [];

	if (isLoading || isError) {
		return (
			<Typography sx={{ py: 1, fontSize: 'data', color: 'text.secondary' }}>
				{isLoading ? 'Cargando movimientos…' : 'No se pudieron leer los movimientos.'}
			</Typography>
		);
	}

	return (
		<DrawerList
			title={(data?.total ?? 0) > SHOWN ? 'Últimas entradas y salidas' : 'Entradas y salidas'}
			unit={rows.length > 0 ? item.unit?.symbol : undefined}
			empty={rows.length === 0 ? 'Todavía no tuvo movimientos.' : undefined}
		>
			{rows.slice(0, SHOWN).map((row) => (
				<DrawerRow
					key={row.id}
					name={row.documentTypeLabel}
					detail={[formatDate(row.occurredAt), row.fiscalDocument?.label ?? row.transfer ?? row.batch]
						.filter(Boolean)
						.join(' · ')}
					value={movedText(row)}
					valueDetail={`Saldo ${formatQuantity(row.balanceAfter)}`}
					onClick={() => onOpenOperation(row.documentId)}
				/>
			))}
		</DrawerList>
	);
}

function LastPurchases({ item, onOpenDocument }: ItemDrawerMovementsTabProps) {
	const purchases = item.providers
		.flatMap(({ name, lastPurchase }) => (lastPurchase ? [{ name, ...lastPurchase }] : []))
		.sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));

	return (
		<DrawerList
			title="Última compra a cada proveedor"
			unit={purchases.length > 0 ? 'precio' : undefined}
			empty={
				purchases.length === 0
					? 'Todavía no se compró. No lleva stock: acá van a aparecer sus compras.'
					: undefined
			}
		>
			{purchases.map((purchase) => (
				<DrawerRow
					key={purchase.fiscalDocumentId}
					name={purchase.name}
					detail={`${formatDate(purchase.issuedAt)} · ${purchase.label}`}
					value={formatMoney(purchase.unitPrice)}
					valueDetail={purchase.inputLabel}
					onClick={() => onOpenDocument(purchase.fiscalDocumentId)}
				/>
			))}
		</DrawerList>
	);
}
