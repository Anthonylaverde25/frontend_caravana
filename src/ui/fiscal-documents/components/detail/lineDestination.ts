import { FiscalDocumentLine } from '@/core/fiscal/domain/entities/FiscalDocument';
import { formatMoney, formatQuantity, formatUnitCost } from '@/core/stock/domain/rules/quantityFormat';

/** Where the line went: a batch, the warehouse, or, for an unpriced delivery note, what waits for the invoice. */
export const destination = (line: FiscalDocumentLine): string => {
	const lot = line.unvaluedLot;

	if (lot) {
		const unit = line.item.unitSymbol;

		if (lot.status === 'VALUED')
			return `Valorizado por la factura a ${formatUnitCost(lot.valuedUnitCost)}${unit ? ` / ${unit}` : ''}`;

		if (lot.status === 'VOIDED') return 'Anulado';

		return `Sin valorizar: ${formatQuantity(lot.remainingQuantity, unit)} de ${formatQuantity(lot.quantity, unit)} · ${formatQuantity(lot.consumedQuantity, unit)} consumidas`;
	}

	if (line.creditEffect === 'RETURN') return 'Devuelto al proveedor';

	// Delivery J: a price-only credit is split by what is still in stock; the rest belongs to what had left.
	if (line.creditEffect === 'PRICE') {
		const credit = line.priceCredit;

		if (!credit) return 'Sólo precio';

		const lowered = `Bajó el costo del stock en ${formatMoney(credit.absorbed)}`;
		const rest = credit.unabsorbed && Number(credit.unabsorbed) > 0 ? credit.unabsorbed : null;

		if (!rest) return lowered;

		const departed = credit.departedQuantity
			? ` a ${formatQuantity(credit.departedQuantity, line.item.unitSymbol)}`
			: '';
		const left = `${formatMoney(rest)} corresponden${departed} que ya habían salido del almacén`;

		return Number(credit.absorbed) > 0 ? `${lowered}; ${left}` : left;
	}

	if (line.deliveryNoteLabel) return 'Entró al almacén con el remito';

	if (line.batch) return `${line.batch.name} · ${line.headsTreated} cab.`;

	return line.item.trackStock ? 'Al almacén' : 'Gasto directo';
};
