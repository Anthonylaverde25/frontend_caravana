import type { DrawerFigure, DrawerReading } from '@/components/detail-drawer/DrawerHero';
import type { Item, ItemDetail, ItemProviderLink } from '@/core/items/domain/entities/Item';
import { behaviorInfo } from '@/core/items/domain/rules/itemBehavior';
import type { WarehouseStock } from '@/core/stock/domain/entities/ItemStock';
import { dec, div, isNegative, isPositive, isPositiveText, isZero, sub, ZERO } from '@/core/stock/domain/rules/decimal';
import { formatMoney, formatQuantity } from '@/core/stock/domain/rules/quantityFormat';

/** The preferred provider, or the only one there is. */
export function mainProvider(providers: ItemProviderLink[]): ItemProviderLink | null {
	return providers.find((provider) => provider.isPreferred) ?? (providers.length === 1 ? providers[0] : null);
}

/** "2 días", "1 día"; null when the provider does not say it. */
export const leadTimeLabel = (days: number | null) => (days === null ? null : `${days} ${days === 1 ? 'día' : 'días'}`);

function buyHint(item: Item | ItemDetail): string | null {
	const provider = 'providers' in item ? mainProvider(item.providers) : null;

	if (!provider) return null;

	const leadTime = leadTimeLabel(provider.leadTimeDays);

	return `Comprar: ${provider.name}${leadTime ? ` entrega en ${leadTime}` : ''}`;
}

function stockFigures(item: Item, symbol: string | null): DrawerFigure[] {
	const { stock } = item;

	if (!stock) return [];

	const quantity = dec(stock.quantity) ?? ZERO;
	const unvalued = dec(stock.unvaluedQuantity) ?? ZERO;

	if (isZero(quantity)) return [];

	const valued = sub(quantity, unvalued);
	// The average is of what has its invoice; with nothing valued there is none.
	const average = isPositive(valued) ? div(dec(stock.value) ?? ZERO, valued) : null;

	return [
		{ label: 'Valorizado', value: formatMoney(stock.value) },
		...(average === null
			? []
			: [{ label: 'Costo promedio', value: formatMoney(average), unit: symbol ? `por ${symbol}` : undefined }]),
		...(isPositiveText(stock.unvaluedQuantity)
			? [{ label: 'Sin factura', value: formatQuantity(stock.unvaluedQuantity, symbol) }]
			: [])
	];
}

/** How far the balance is from its critical level; only when a single warehouse says it all. */
function criticalLevel(warehouses: WarehouseStock[], symbol: string | null): Pick<DrawerReading, 'note' | 'ratio'> {
	const level = warehouses.length === 1 ? dec(warehouses[0].criticalStock) : null;

	if (level === null || !isPositive(level)) return {};

	return {
		note: `Nivel crítico ${formatQuantity(level, symbol)}`,
		ratio: Number(warehouses[0].quantity) / Number(warehouses[0].criticalStock)
	};
}

/** How the drawer tells an item: its balance and whether it is enough, or what it is when it keeps none. */
export function itemReading(item: Item | ItemDetail, warehouses: WarehouseStock[]): DrawerReading {
	const off = item.isActive
		? []
		: [{ icon: 'heroicons-outline:no-symbol', text: 'Desactivado: no se ofrece para compras ni consumos' }];

	if (!item.trackStock || !item.stock) {
		const { value, description } = behaviorInfo(item.behavior);

		return {
			tone: 'neutral',
			figure: value === 'SERVICE' ? 'Servicio' : value === 'EXPENSE_ARTICLE' ? 'Gasto' : 'Sin stock',
			caption:
				value === 'STOCKED_ARTICLE' ? undefined : description.replace(/^./, (first) => first.toLowerCase()),
			lines: off
		};
	}

	const symbol = item.unit?.symbol ?? null;
	const quantity = dec(item.stock.quantity) ?? ZERO;
	const hint = item.isActive ? buyHint(item) : null;
	const buy = hint ? [{ icon: 'heroicons-outline:light-bulb', text: hint }] : [];
	const base = { figure: formatQuantity(quantity, symbol), figures: stockFigures(item, symbol) };
	const level = criticalLevel(warehouses, symbol);

	if (isNegative(quantity) || item.stock.hasNegative) {
		return {
			...base,
			tone: 'danger',
			caption: isNegative(quantity) ? 'saldo negativo' : 'en stock, con un almacén en negativo',
			lines: [
				{ icon: 'heroicons-outline:exclamation-triangle', text: 'Salió más de lo que entró: contar' },
				...off
			]
		};
	}

	if (item.stock.hasCritical) {
		return {
			...base,
			...level,
			tone: 'attention',
			caption: warehouses.length > 1 ? 'en stock, con un almacén bajo su nivel' : 'bajo el nivel crítico',
			lines: [...buy, ...off]
		};
	}

	if (isZero(quantity)) return { ...base, tone: 'neutral', figure: 'Sin stock', lines: [...buy, ...off] };

	return { ...base, tone: item.isActive ? 'done' : 'neutral', caption: 'en stock', lines: off };
}
