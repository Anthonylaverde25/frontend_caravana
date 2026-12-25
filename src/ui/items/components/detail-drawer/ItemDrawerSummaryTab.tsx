import { Box, Typography } from '@mui/material';
import DrawerAction from '@/components/detail-drawer/DrawerAction';
import DrawerFact from '@/components/detail-drawer/DrawerFact';
import { DrawerList, DrawerRow } from '@/components/detail-drawer/DrawerList';
import type { ItemDetail } from '@/core/items/domain/entities/Item';
import type { WarehouseStock } from '@/core/stock/domain/entities/ItemStock';
import { dec, isPositiveText } from '@/core/stock/domain/rules/decimal';
import { formatMoney, formatQuantity } from '@/core/stock/domain/rules/quantityFormat';
import { leadTimeLabel } from './itemReading';

interface ItemDrawerSummaryTabProps {
	item: ItemDetail;
	/** Null while they load. */
	warehouses: WarehouseStock[] | null;
	stockFailed: boolean;
	onCount: (stock: WarehouseStock) => void;
	onEditProviders: () => void;
	onOpenProvider: (providerId: number) => void;
}

function warehouseDetail({ warehouse, criticalStock }: WarehouseStock, symbol: string | null): string {
	const level = isPositiveText(criticalStock)
		? `Nivel crítico ${formatQuantity(criticalStock, symbol)}`
		: 'Sin nivel crítico';

	return warehouse.isActive ? level : `Inactivo · ${level}`;
}

/** The item today: where it is and who sells it, with the last price of each. */
export default function ItemDrawerSummaryTab({
	item,
	warehouses,
	stockFailed,
	onCount,
	onEditProviders,
	onOpenProvider
}: ItemDrawerSummaryTabProps) {
	const symbol = item.unit?.symbol ?? null;
	const total = (warehouses ?? []).reduce((sum, stock) => sum + Math.max(0, Number(stock.quantity)), 0);

	return (
		<>
			{item.trackStock &&
				(stockFailed || warehouses === null ? (
					<Typography sx={{ py: 1, fontSize: 'data', color: 'text.secondary' }}>
						{stockFailed ? 'No se pudo leer el stock por almacén.' : 'Cargando el stock…'}
					</Typography>
				) : (
					<DrawerList
						title="Dónde está"
						unit={warehouses.length > 0 ? (symbol ?? undefined) : undefined}
						empty={
							warehouses.length === 0
								? 'Todavía no entró a ningún almacén. Entra con un comprobante de compra o con el stock inicial.'
								: undefined
						}
					>
						{warehouses.map((stock) => (
							<DrawerRow
								key={stock.warehouse.id}
								name={stock.warehouse.name ?? stock.warehouse.code ?? 'Almacén'}
								detail={warehouseDetail(stock, symbol)}
								value={formatQuantity(dec(stock.quantity))}
								share={warehouses.length > 1 && total > 0 ? Number(stock.quantity) / total : undefined}
								action={
									warehouses.length > 1 && (
										<DrawerAction
											label={`Contar en ${stock.warehouse.name ?? stock.warehouse.code}`}
											icon="heroicons-outline:clipboard-document-check"
											onClick={() => onCount(stock)}
										/>
									)
								}
							/>
						))}
					</DrawerList>
				))}
			<DrawerList
				title={item.type === 'SERVICE' ? 'Quién lo presta' : 'Quién lo vende'}
				unit={item.providers.length > 0 ? 'última compra' : undefined}
				empty={item.providers.length === 0 ? 'Ningún proveedor vinculado.' : undefined}
			>
				{item.providers.map((provider) => {
					const leadTime = leadTimeLabel(provider.leadTimeDays);

					return (
						<DrawerRow
							key={provider.providerId}
							name={provider.name}
							detail={
								[provider.isPreferred ? 'Preferido' : null, leadTime ? `entrega en ${leadTime}` : null]
									.filter(Boolean)
									.join(' · ')
									.replace(/^./, (first) => first.toUpperCase()) || undefined
							}
							value={provider.lastPurchase ? formatMoney(provider.lastPurchase.unitPrice) : 'Sin compras'}
							valueDetail={provider.lastPurchase?.inputLabel}
							onClick={() => onOpenProvider(provider.providerId)}
						/>
					);
				})}
			</DrawerList>
			{item.providers.length === 0 && (
				<DrawerAction
					label="Vincular proveedor"
					text="Vincular"
					edge="start"
					onClick={onEditProviders}
				/>
			)}
			{item.description && (
				<Box sx={{ mt: 1, pt: 1, borderTop: 1, borderColor: 'divider' }}>
					<DrawerFact
						icon="heroicons-outline:document-text"
						label="Descripción"
						value={item.description}
					/>
				</Box>
			)}
		</>
	);
}
