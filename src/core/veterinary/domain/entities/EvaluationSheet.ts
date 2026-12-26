import type { InstitutionMeta, SampleDestinationPlan } from '../VeterinaryTypes';

/** One bull of the chute sheet, as it is being filled in. */
export interface EvaluationSheetRow {
	caravan_id: number;
	caravan_number: string;
	initial_status: string;
	scrotal_circumference: string;
	body_condition_score: string;
	libido: string;
	aplomo_notes: string;
	prepuce_scrape: boolean;
	prepuce_scrape_tube: string;
	blood_serology: boolean;
	blood_serology_tube: string;
	observations: string;
}

/** Who answers for the chute session, and when it was. */
export interface EvaluationSheetHeader {
	veterinarian_id: number | '';
	evaluation_date: string;
	sample_round: number;
}

/** ADR-23: how the act reaches the professional who has to sign it. */
export type SheetSignatureDelivery = 'PORTAL_INBOX' | 'SIGNATURE_LINK';

/**
 * ADR-16: how wide the temporary grant is.
 *
 * `ACT` is the narrowest and the default — a one-shot credential for one document, so a link
 * that leaks or gets forwarded exposes that act and nothing else. `STANDING` is for the
 * professional you work with every campaign: one link, all their acts, and no new credential
 * every time a sheet closes.
 */
export type SignatureLinkScope = 'ACT' | 'STANDING';

/** What is declared when the sheet is closed. */
export interface EvaluationSheetClosing {
	/** ADR-39: the centre the professional is working with. Optional. */
	institution: InstitutionMeta;
	/** ADR-40: an intention declared here, where the professional actually knows it. */
	destination_plan: SampleDestinationPlan;
	dispatch_note_number: string;
	dispatched_at: string;
	observations: string;
	signature_delivery: SheetSignatureDelivery;
	/** Only used when the act travels as a temporary signature link. */
	signature_link_scope: SignatureLinkScope;
	recipient_email: string;
}
