import { Partner } from '@/core/partners/domain/entities/Partner';

/** Who issued the document in the image, against the company's portfolio (Delivery F). */
export type RecognitionStatus = 'MATCHED' | 'ROLE_MISSING' | 'NEW' | 'UNREADABLE';

export type RecognitionReason =
	| 'NO_CUIT'
	| 'ISSUER_BLOCK_UNCERTAIN'
	| 'INVALID_CHECK_DIGIT'
	| 'SAME_AS_RECEIVER'
	| 'ISSUED_BY_OWN_COMPANY'
	| 'ISSUER_IS_OWN_COMPANY';

/** Where the issuer's CUIT came from: the ARCA QR (no interpretation) or the vision model. */
export type CuitSource = 'qr' | 'vision';

export interface IssuerRead {
	cuit: string | null;
	source: CuitSource | null;
	/** The model read another issuer CUIT than the QR; the QR's is used. */
	discrepancyCuit: string | null;
	name: string | null;
	legalName: string | null;
	address: string | null;
	vatCondition: string | null;
}

/** How the item of a read line was found (Delivery G): EXACT by name, AI (level HIGH) or not at all. */
export type LineResolutionSource = 'EXACT' | 'AI' | 'NONE';

export type LineMatchLevel = 'EXACT' | 'HIGH' | 'MEDIUM' | 'NONE';

/**
 * What a line says about its unit (Delivery I): the unit printed in the unit column or next to the
 * quantity, the counting word that opens the description, and what one container holds.
 */
export interface PaperUnit {
	printed: string | null;
	described: string | null;
	content: { quantity: number; code: string | null } | null;
}

/**
 * The unit chosen for the resolved item (Delivery I). MATCHED and SINGLE_OPTION are set on the row;
 * SUGGESTED waits for the user's click; the rest leave it empty and say why (AGENTS.md §5.D).
 */
export type PaperUnitStatus = 'MATCHED' | 'SUGGESTED' | 'SINGLE_OPTION' | 'NOT_PRINTED' | 'NO_MATCH' | 'AMBIGUOUS';

export interface LineInputRead {
	status: PaperUnitStatus;
	basis: 'PRINTED' | 'DESCRIBED' | 'NONE';
	kind: 'UNIT' | 'PRESENTATION' | null;
	id: number | null;
	reason: 'UNKNOWN_UNIT' | 'INCOMPATIBLE_UNIT' | 'NO_PRESENTATION' | 'CONTENT_MISMATCH' | null;
	/** Presentations of the container the paper names, when it did not decide among them. */
	candidates: number[];
}

/** A line read from the paper, with the item it was resolved to. Quantity and prices as API decimals. */
export interface ResolvedFiscalLine {
	position: number;
	code: string | null;
	description: string;
	quantity: string | null;
	unitPrice: string | null;
	vatRateCode: string | null;
	vatTaxRateId: number | null;
	resolution: {
		source: LineResolutionSource;
		level: LineMatchLevel;
		itemId: number | null;
		reason: string | null;
		/** MEDIUM: the candidate the link dialog offers first; not set on the line. */
		suggestedItemId: number | null;
		note: 'MATCHER_UNAVAILABLE' | null;
	};
	paperUnit: PaperUnit | null;
	/** Null when no item was resolved. */
	input: LineInputRead | null;
	/** Delivery J: what a credit note line says it is, by its words; used on credit notes only. */
	creditHint: CreditHint | null;
}

/** RETURN ("Devolución"), PRICE ("Bonificación", "Diferencia de precio") or FINANCIAL ("pronto pago"). */
export type CreditHint = 'RETURN' | 'PRICE' | 'FINANCIAL';

/** An invoice the system found for what a credit note prints. */
export interface ReadCreditedInvoice {
	id: number;
	label: string;
	issuedAt: string;
}

/**
 * Delivery J: what a credit note prints as credited (RG 4540/2019 art. 3): invoices, each looked up
 * among the provider's registered ones, or a period, with the registered invoices within it.
 */
export interface ReadCredits {
	printed: { label: string; issuedAt: string | null; invoice: ReadCreditedInvoice | null }[];
	period: { from: string; to: string } | null;
	inPeriod: ReadCreditedInvoice[];
}

/**
 * How one header field was read (Delivery H): MATCH (paper and ARCA QR agree), DIFFERENT (they
 * disagree: both are shown and the user decides, AGENTS.md §5.D), or a single source.
 */
export type ReadFieldStatus = 'MATCH' | 'DIFFERENT' | 'QR_ONLY' | 'PRINTED_ONLY' | 'NONE';

export interface ReadField<T> {
	qr: T | null;
	printed: T | null;
	status: ReadFieldStatus;
}

/** The header of the paper per field and source; the type is already a catalog id. */
export interface ReadHeader {
	type: ReadField<number> & { qrCode: number | null; printedText: string | null };
	pointOfSale: ReadField<number>;
	number: ReadField<number>;
	/** Y-m-d. */
	issuedAt: ReadField<string>;
	issuerCuit: ReadField<string> & { printedProvider: Partner | null };
	receiverCuit: ReadField<string>;
	/** The total the QR carries. */
	qrTotal: string | null;
	/** The same document already registered (D7). */
	duplicate: { id: number; label: string; issuedAt: string } | null;
	/** Credit notes only. */
	credits: ReadCredits | null;
}

export interface ProviderRecognition {
	status: RecognitionStatus;
	reason: RecognitionReason | null;
	provider: Partner | null;
	issuer: IssuerRead;
	/** ISSUER_IS_OWN_COMPANY: the other CUIT on the paper, probably the real issuer. */
	suggestedCuit: string | null;
	/** Null when the document names no receiver CUIT (final consumer, delivery note): not an error. */
	receiver: { cuit: string; source: CuitSource } | null;
	receiverMismatch: boolean;
	companyCuit: string | null;
	companyCuitMissing: boolean;
	lines: ResolvedFiscalLine[];
	/** Null when neither the QR nor the paper gave a header. */
	header: ReadHeader | null;
}
