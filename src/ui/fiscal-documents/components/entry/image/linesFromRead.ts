import { Item } from '@/core/items/domain/entities/Item';
import { LineInputRead, ResolvedFiscalLine } from '@/core/fiscal/domain/entities/ProviderRecognition';
import { UnitOfMeasure } from '@/core/items/domain/entities/UnitOfMeasure';
import { inputOptions } from '@/core/stock/domain/rules/lineConversion';
import { effectFromHint, emptyLine, FiscalLineState } from '../fiscalEntryState';

/** "1250.0000" → "1250": the API's scale is not what the operator reads on the paper. */
const plain = (value: string | null): string =>
	value === null ? '' : value.includes('.') ? value.replace(/\.?0+$/, '') : value;

/** "u:12" / "p:5" of a read unit (Delivery I). */
export const inputValue = (input: Pick<LineInputRead, 'kind' | 'id'> | null): string =>
	input?.id ? `${input.kind === 'PRESENTATION' ? 'p' : 'u'}:${input.id}` : '';

/**
 * The unit of a read row (Delivery I): only what the paper writes as a unit, or the item's only
 * option. A suggestion from the description waits for the user; the item's unit is never assumed.
 */
const readInputSource = (input: LineInputRead | null): string =>
	input && (input.status === 'MATCHED' || input.status === 'SINGLE_OPTION') ? inputValue(input) : '';

/**
 * The item's only option (Delivery I): its unit, when it has no presentations and no other unit
 * converts with it. Used when the operator changes the item of a read row.
 */
export const onlyInputSource = (item: Item | null | undefined, units: UnitOfMeasure[]): string =>
	item?.unit && item.presentationsCount === 0 && inputOptions(item.unit.id, units, []).length === 1
		? `u:${item.unit.id}`
		: '';

interface Context {
	items: Item[];
	discriminates: boolean;
	/** A delivery note without prices: the price is not loaded. */
	unpriced: boolean;
}

/** Rows of the sheet from the lines read: the item when it was resolved, and what the paper says. */
export function linesFromRead(
	lines: ResolvedFiscalLine[],
	{ items, discriminates, unpriced }: Context
): FiscalLineState[] {
	return lines.map((line) => {
		const item = items.find((i) => i.id === line.resolution.itemId);
		const itemId = item ? item.id : null;

		return {
			...emptyLine(),
			itemId,
			inputQuantity: plain(line.quantity),
			inputSource: itemId ? readInputSource(line.input) : '',
			unitPrice: unpriced ? '' : plain(line.unitPrice),
			vatRateId: discriminates ? line.vatTaxRateId : null,
			// Delivery J: the paper's words suggest it on a stocked item; the sheet marks it "Leído por IA".
			creditEffect: item?.trackStock ? effectFromHint(line.creditHint) : null,
			read: {
				description: line.description,
				code: line.code,
				quantity: plain(line.quantity) || null,
				// An item outside the screen's list (e.g. not stocked on a delivery note) stays unresolved.
				source: itemId ? line.resolution.source : 'NONE',
				level: line.resolution.level,
				reason: line.resolution.reason,
				suggestedItemId: line.resolution.suggestedItemId ?? (itemId ? null : line.resolution.itemId),
				note: line.resolution.note,
				vatRateId: line.vatTaxRateId,
				paperUnit: line.paperUnit,
				input: itemId && line.input ? { ...line.input, itemId } : null,
				creditHint: line.creditHint
			}
		};
	});
}
