import { FiscalDocumentDetail, StockOperationRef } from '@/core/fiscal/domain/entities/FiscalDocument';

export interface StockOperationSummary extends StockOperationRef {
	/** The articles it moved or revalued. */
	items: string[];
	/** What it did, in the user's words. */
	caption: string;
}

/**
 * Each stock operation with the articles that went through it (H2-F3): a price credit carries the
 * price-only lines that point at it; the other operation carries every stocked line that is not price-only.
 */
export function stockOperationsOf(d: FiscalDocumentDetail): StockOperationSummary[] {
	return d.stockOperations.map((operation) => {
		const isPriceCredit = operation.type === 'PRICE_CREDIT';
		const lines = isPriceCredit
			? d.lines.filter((l) => l.priceCredit?.operation?.id === operation.id)
			: d.lines.filter((l) => l.item.trackStock && l.creditEffect !== 'PRICE');
		const items = [...new Set(lines.map((l) => l.item.name))];
		const label = isPriceCredit ? 'Bonificación (baja el costo, sin mover unidades)' : operation.type === 'RETURN_TO_PROVIDER' ? 'Devolución al proveedor' : null;

		return { ...operation, items, caption: [label, items.join(', ')].filter(Boolean).join(': ') };
	});
}

/** "N.º 45 y N.º 46": the numbers of the operations, for a sentence. */
export function operationNumbers(operations: StockOperationRef[]): string {
	const numbers = operations.map((o) => `N.º ${o.number}`);

	return numbers.length <= 1 ? (numbers[0] ?? '') : `${numbers.slice(0, -1).join(', ')} y ${numbers[numbers.length - 1]}`;
}
