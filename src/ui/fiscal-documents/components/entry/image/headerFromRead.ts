import { FiscalDocumentType } from '@/core/fiscal/domain/entities/FiscalCatalog';
import { ReadDiscrepancy } from '@/core/fiscal/domain/entities/FiscalDocument';
import { ReadField, ReadHeader, ResolvedFiscalLine } from '@/core/fiscal/domain/entities/ProviderRecognition';
import { padDigits } from '@/core/fiscal/domain/rules/documentNumber';
import { FiscalHeaderState } from '../fiscalEntryState';

/** Where the value of a header field came from (Delivery H, D3). */
export type ReadOrigin = 'match' | 'qr' | 'printed';

/**
 * What the paper said for one header field, as the sheet stores it (strings of FiscalHeaderState).
 * `different`: the paper and its QR disagree; both are shown and the user decides (AGENTS.md §5.D).
 */
export interface ReadMark {
	origin: ReadOrigin;
	/** The value the read proposes: the QR's when there is one. */
	value: string;
	qr: string | null;
	printed: string | null;
	different: boolean;
}

export type MarkedField = 'typeId' | 'pointOfSale' | 'number' | 'issuedAt' | 'declaredTotal' | 'isValued';

export type HeaderMarks = Partial<Record<MarkedField, ReadMark>>;

/** What the sheet starts with: a field still holding it counts as untouched (D5). */
export interface HeaderDefaults {
	typeId: number | null;
	issuedAt: string;
}

const ORIGIN: Record<string, ReadOrigin> = {
	MATCH: 'match',
	DIFFERENT: 'qr',
	QR_ONLY: 'qr',
	PRINTED_ONLY: 'printed'
};

const mark = <T>(field: ReadField<T>, format: (value: T) => string): ReadMark | null => {
	if (field.status === 'NONE') return null;

	const qr = field.qr === null ? null : format(field.qr);
	const printed = field.printed === null ? null : format(field.printed);

	return {
		origin: ORIGIN[field.status],
		value: (qr ?? printed) as string,
		qr,
		printed,
		different: field.status === 'DIFFERENT'
	};
};

/**
 * D9 (Q1): a delivery note whose lines all carry a price "trae precios"; none, "sin precios"; mixed,
 * nothing is proposed.
 */
const pricing = (lines: ResolvedFiscalLine[]): boolean | null => {
	if (lines.length === 0) return null;

	const priced = lines.filter((l) => l.unitPrice !== null).length;

	return priced === lines.length ? true : priced === 0 ? false : null;
};

/**
 * The header fields a reading fills and the marks shown under each one (Delivery H). Only an empty
 * field, or one still at the screen's default, is filled (D5): what the operator typed stays, and
 * its mark shows what the paper says.
 */
export function headerFromRead(
	read: ReadHeader,
	lines: ResolvedFiscalLine[],
	current: FiscalHeaderState,
	defaults: HeaderDefaults,
	types: FiscalDocumentType[]
): { patch: Partial<FiscalHeaderState>; marks: HeaderMarks } {
	const marks: HeaderMarks = {};
	const patch: Partial<FiscalHeaderState> = {};

	const typeMark = mark(read.type, String);
	const untouchedType = current.typeId === null || current.typeId === defaults.typeId;

	if (typeMark && types.some((t) => String(t.id) === typeMark.value)) {
		marks.typeId = typeMark;

		if (untouchedType) patch.typeId = Number(typeMark.value);
	}

	const fill = (field: 'pointOfSale' | 'number' | 'issuedAt', m: ReadMark | null, untouched: boolean) => {
		if (!m) return;

		marks[field] = m;

		if (untouched) patch[field] = m.value;
	};
	fill(
		'pointOfSale',
		mark(read.pointOfSale, (v) => padDigits(String(v), 4)),
		current.pointOfSale === ''
	);
	fill(
		'number',
		mark(read.number, (v) => padDigits(String(v), 8)),
		current.number === ''
	);
	fill(
		'issuedAt',
		mark(read.issuedAt, (v) => v),
		current.issuedAt === '' || current.issuedAt === defaults.issuedAt
	);

	const typeId = patch.typeId ?? current.typeId;
	const type = types.find((t) => t.id === typeId);

	// D6: the QR's total is "Total del papel"; a delivery note has none.
	if (read.qrTotal && type?.kind !== 'DELIVERY_NOTE') {
		marks.declaredTotal = { origin: 'qr', value: read.qrTotal, qr: read.qrTotal, printed: null, different: false };

		if (current.declaredTotal.trim() === '') patch.declaredTotal = read.qrTotal;
	}

	// Delivery J: the invoices the credit note prints and the system found are preselected; a period
	// only proposes its invoices (the user associates them).
	if (type?.kind === 'CREDIT_NOTE' && read.credits && current.creditedIds.length === 0) {
		const found = read.credits.printed.flatMap((p) => (p.invoice ? [p.invoice.id] : []));

		if (found.length > 0) patch.creditedIds = [...new Set(found)];
	}

	const valued = type?.kind === 'DELIVERY_NOTE' ? pricing(lines) : null;

	if (valued !== null) {
		marks.isValued = {
			origin: 'printed',
			value: String(valued),
			qr: null,
			printed: String(valued),
			different: false
		};

		if (current.isValued === null) patch.isValued = valued;
	}

	return { patch, marks };
}

/** The field name the API keeps for each marked field. */
const API_FIELD: Partial<Record<MarkedField, ReadDiscrepancy['field']>> = {
	typeId: 'type',
	pointOfSale: 'point_of_sale',
	number: 'number',
	issuedAt: 'issued_at'
};

/**
 * D8: what each source said for every field that differed, and what the sheet holds now. The type
 * travels by its code ("INVOICE_A"), legible in the record.
 */
export function readDiscrepancies(
	marks: HeaderMarks,
	header: FiscalHeaderState,
	types: FiscalDocumentType[]
): ReadDiscrepancy[] {
	const typeCode = (id: string | null) => (id === null ? null : (types.find((t) => String(t.id) === id)?.code ?? id));

	return (Object.keys(API_FIELD) as MarkedField[]).flatMap((field) => {
		const m = marks[field];

		if (!m?.different) return [];

		const chosen = header[field as 'typeId' | 'pointOfSale' | 'number' | 'issuedAt'];
		const chosenText = chosen === null || chosen === '' ? null : String(chosen);
		const isType = field === 'typeId';

		return [
			{
				field: API_FIELD[field] as ReadDiscrepancy['field'],
				printed: isType ? typeCode(m.printed) : m.printed,
				qr: isType ? typeCode(m.qr) : m.qr,
				chosen: isType ? typeCode(chosenText) : chosenText
			}
		];
	});
}

/** Point of sale and number shown as one field ("0003-00012877"), as the paper prints them. */
export function numberMark(marks: HeaderMarks): ReadMark | null {
	const pos = marks.pointOfSale;
	const num = marks.number;

	if (!pos && !num) return null;

	const join = (a: string | null | undefined, b: string | null | undefined) =>
		a == null && b == null ? null : `${a ?? '????'}-${b ?? '????????'}`;
	const qr = join(pos?.qr, num?.qr);
	const printed = join(pos?.printed, num?.printed);
	const different = !!pos?.different || !!num?.different;
	const origin: ReadOrigin =
		pos?.origin === 'match' && num?.origin === 'match' ? 'match' : (num?.origin ?? pos?.origin ?? 'printed');

	return { origin: different ? 'qr' : origin, value: (qr ?? printed) as string, qr, printed, different };
}
