import { StockAccountingSummary } from '@/core/stock/domain/entities/StockAccountingSummary';

function escapeCsv(value: string | number | null | undefined): string {
	return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

/** Downloads a UTF-8 BOM CSV ready for Excel / accounting studio review. */
export function exportAccountingCsv(summary: StockAccountingSummary): void {
	const { period, reconciliation, consumptionsByCategory, items, health } = summary;
	const scopeName = period.warehouse ? `${period.warehouse.code}_${period.warehouse.name}` : 'consolidado_empresa';

	const rows: (string | number | null | undefined)[][] = [
		['Resumen Contable de Stock (Bienes de Cambio · Insumos)'],
		['Período', `${period.from} al ${period.to}`, 'Alcance', period.warehouse ? `${period.warehouse.code} · ${period.warehouse.name}` : 'Consolidado Empresa'],
		['Base de valuación', period.valuationBasis],
		[],
		['CUADRO DE CONCILIACIÓN PATRIMONIAL'],
		['Sección', 'Concepto', 'Imputación sugerida', 'Respaldo documental', 'Movimientos', 'Importe ($)'],
		['Apertura', 'Existencia inicial del período', 'Saldo de apertura valuado', '', '', reconciliation.openingValue],
		...reconciliation.entries.map((b) => ['Altas (+)', b.label, b.account, b.documentarySupport, b.documentsCount, b.amount]),
		...reconciliation.exits.map((b) => ['Bajas (-)', b.label, b.account, b.documentarySupport, b.documentsCount, `-${b.amount}`]),
		...reconciliation.adjustments.map((b) => ['Ajustes (+/-)', b.label, b.account, b.documentarySupport, b.documentsCount, b.amount]),
		['Cierre', 'Existencia final del período', 'Saldo valuado al corte', '', '', reconciliation.closingValue],
		...(reconciliation.materializedValue !== null
			? [['Control', 'Valuación actual en depósitos', 'Diferencia: ' + (reconciliation.materializedDiff ?? '0'), '', '', reconciliation.materializedValue]]
			: []),
		[],
		['CONSUMOS POR RUBRO DE INSUMO'],
		['Categoría', 'Productivo (lotes / IA) ($)', 'Uso general ($)', 'Movimientos', 'Total ($)'],
		...consumptionsByCategory.map((c) => [c.categoryName, c.productiveCost, c.generalCost, c.documentsCount, c.totalCost]),
		[],
		['APERTURA POR ARTÍCULO (CPP + REFERENCIA GANANCIAS ART. 56 / RT 54)'],
		['Código', 'Artículo', 'Rubro', 'Unidad', 'Saldo inicial', 'Entradas', 'Salidas', 'Saldo final', 'Valor CPP ($)', 'Sin valorizar', 'Últ. costo compra', 'Fecha últ. compra', 'En último bimestre'],
		...items.map((it) => [
			it.code,
			it.name,
			it.category,
			it.unitSymbol ?? '',
			it.openingQuantity,
			it.entriesQuantity,
			it.exitsQuantity,
			it.closingQuantity,
			it.closingValue,
			it.unvaluedQuantity,
			it.lastPurchaseUnitCost ?? '',
			it.lastPurchaseDate ?? '',
			it.lastPurchaseInBimestre ? 'Sí' : 'No'
		]),
		[],
		['ALERTAS Y PENDIENTES DEL PERÍODO'],
		['Control', 'Cantidad / Importe'],
		['Remitos sin factura (pendientes)', `${health.unvaluedLots.documentsCount} remitos (${health.unvaluedLots.lotsCount} renglones)`],
		['Saldos negativos al corte', health.negativeBalances.count],
		['Salidas valuadas en $ 0', health.zeroCostExits.count],
		['Costos no absorbidos (a resultados)', health.unabsorbedCosts.netAmount]
	];

	const csv = rows.map((r) => r.map(escapeCsv).join(';')).join('\n');
	const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = `resumen_contable_stock_${period.from}_${period.to}_${scopeName.replace(/\s+/g, '_').toLowerCase()}.csv`;
	link.click();
	URL.revokeObjectURL(url);
}
