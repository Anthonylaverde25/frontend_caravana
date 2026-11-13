import { Box, Typography } from '@mui/material';
import { ItemDetail } from '@/core/items/domain/entities/Item';
import { isPositiveText } from '@/core/stock/domain/rules/decimal';
import { formatMoney, formatQuantity } from '@/core/stock/domain/rules/quantityFormat';

interface ItemKpiRowProps {
	item: ItemDetail;
}

interface KpiFigure {
	label: string;
	value: string;
	hint: string;
	tone?: 'error' | 'warning';
}

/**
 * Figures an item is read by in a hairline-split row (mirrors PartnerKpiRow).
 */
export default function ItemKpiRow({ item }: ItemKpiRowProps) {
	const symbol = item.unit?.symbol ?? null;
	const activePresentations = item.presentations.filter((p) => p.isActive).length;
	const preferredProvider = item.providers.find((p) => p.isPreferred);
	const stock = item.stock;
	const unvalued = stock && isPositiveText(stock.unvaluedQuantity);
	const warehousesWithBalance = stock ? stock.byWarehouse.filter((w) => Number(w.quantity) !== 0).length : 0;

	const stockTone: KpiFigure['tone'] = stock?.hasNegative
		? 'error'
		: stock?.hasCritical
			? 'warning'
			: undefined;

	const figures: KpiFigure[] = [
		...(item.trackStock
			? [
					{
						label: 'Existencia total',
						value: stock ? formatQuantity(stock.quantity, symbol) : '0',
						hint: unvalued
							? `${formatQuantity(stock.unvaluedQuantity, symbol)} sin factura`
							: `${warehousesWithBalance} ${warehousesWithBalance === 1 ? 'almacén con saldo' : 'almacenes con saldo'}`,
						tone: stockTone
					},
					{
						label: 'Valorizado',
						value: stock ? formatMoney(stock.value) : '$ 0,00',
						hint: unvalued ? 'parcial (falta factura)' : 'costo promedio ponderado'
					}
				]
			: []),
		{
			label: 'Presentaciones',
			value: String(item.presentations.length),
			hint:
				item.presentations.length > 0
					? `${activePresentations} ${activePresentations === 1 ? 'activa' : 'activas'}`
					: `En unidad (${symbol || 'base'})`
		},
		{
			label: 'Proveedores',
			value: String(item.providers.length),
			hint: preferredProvider ? `Preferido: ${preferredProvider.name}` : item.providers.length > 0 ? 'Sin preferido' : 'Sin vincular'
		}
	];

	return (
		<Box sx={{ px: { xs: 2.5, md: 3.5 }, py: 3 }}>
			<Box sx={{ overflow: 'hidden' }}>
				<Box
					component="dl"
					sx={{
						m: 0,
						ml: '-25px',
						display: 'grid',
						gridTemplateColumns: 'repeat(auto-fit, minmax(min(170px, 100%), 1fr))',
						rowGap: 2.5
					}}
				>
					{figures.map((figure) => (
						<Box key={figure.label} sx={{ pl: 3, borderLeft: 1, borderColor: 'divider', minWidth: 0 }}>
							<Typography component="dt" sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
								{figure.label}
							</Typography>
							<Typography
								component="dd"
								sx={{
									m: 0,
									mt: 0.25,
									fontSize: '1.75rem',
									lineHeight: 1.2,
									fontWeight: 600,
									letterSpacing: '-0.02em',
									color:
										figure.tone === 'error'
											? 'error.main'
											: figure.tone === 'warning'
												? 'warning.dark'
												: 'text.primary'
								}}
							>
								{figure.value}
							</Typography>
							<Typography component="dd" sx={{ m: 0, mt: 0.25, fontSize: '0.75rem', color: 'text.secondary' }} noWrap>
								{figure.hint}
							</Typography>
						</Box>
					))}
				</Box>
			</Box>
		</Box>
	);
}

