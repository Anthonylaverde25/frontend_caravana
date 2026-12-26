import type { BullHealthEvaluation } from '@/core/pre-service/domain/BullHealthEvaluation';
import type { EvaluationSheetClosing, EvaluationSheetHeader, EvaluationSheetRow } from '../entities/EvaluationSheet';
import type {
	IssueVeterinaryPortalTokenInput,
	RegisterEvaluationSheetInput,
	VeterinaryPortalAccessToken
} from '../VeterinaryTypes';

const isPending = ({ lab_samples }: BullHealthEvaluation, sampleType: string): boolean =>
	lab_samples?.some((sample) => sample.sample_type === sampleType && sample.status === 'PENDING_RESULTS') ?? false;

/** The sheet of the bulls chosen, starting from what is already known of each one. */
export function sheetRowsOf(bulls: BullHealthEvaluation[], selectedIds: number[]): EvaluationSheetRow[] {
	return bulls
		.filter((bull) => selectedIds.includes(bull.caravan_id))
		.map((bull, index) => {
			const position = String(index + 1).padStart(2, '0');

			return {
				caravan_id: bull.caravan_id,
				caravan_number: bull.caravan_number,
				initial_status: bull.status,
				scrotal_circumference: bull.scrotal_circumference_cm ? String(bull.scrotal_circumference_cm) : '',
				body_condition_score: bull.body_condition_score ? String(bull.body_condition_score) : '3.5',
				libido: bull.libido || 'MEDIA',
				aplomo_notes: bull.aplomo_notes || 'Aplomos correctos, sin afecciones.',
				prepuce_scrape: isPending(bull, 'PREPUCE_SCRAPE'),
				prepuce_scrape_tube: `R-01-${position}`,
				blood_serology: isPending(bull, 'BLOOD_SEROLOGY'),
				blood_serology_tube: `S-01-${position}`,
				observations: bull.observations || ''
			};
		});
}

export const tubesOf = (rows: EvaluationSheetRow[]): number =>
	rows.reduce((total, row) => total + (row.prepuce_scrape ? 1 : 0) + (row.blood_serology ? 1 : 0), 0);

/** A drawn tube with no label cannot be matched back to the animal when the laboratory reports. */
export const rowsWithUntaggedTube = (rows: EvaluationSheetRow[]): EvaluationSheetRow[] =>
	rows.filter(
		(row) => (row.prepuce_scrape && !row.prepuce_scrape_tube) || (row.blood_serology && !row.blood_serology_tube)
	);

export const canCloseSheet = (rows: EvaluationSheetRow[], header: EvaluationSheetHeader): boolean =>
	rows.length > 0 && header.veterinarian_id !== '' && rowsWithUntaggedTube(rows).length === 0;

/**
 * ADR-34: a live grant that already opens every act of this professional. Minting a second one
 * would hand another credential to somebody who can already get in — more secrets around, none
 * of them easier to revoke.
 */
export const standingGrantOf = (
	grants: VeterinaryPortalAccessToken[],
	veterinarianId: number | ''
): VeterinaryPortalAccessToken | undefined =>
	grants.find(
		(grant) =>
			grant.veterinarian_id === veterinarianId &&
			grant.is_usable &&
			!grant.is_scoped_to_act &&
			grant.batch_id === null
	);

const numberOf = (text: string): number | null => (text ? parseFloat(text) : null);

export function toActPayload(
	rows: EvaluationSheetRow[],
	header: EvaluationSheetHeader,
	closing: EvaluationSheetClosing
): RegisterEvaluationSheetInput {
	return {
		veterinarian_id: Number(header.veterinarian_id),
		evaluation_date: header.evaluation_date,
		sample_round: header.sample_round,
		// ADR-39: the centre is optional; without a name nothing is sent, instead of an empty object
		// the server would have to interpret.
		institution: closing.institution.nombre.trim() ? closing.institution : null,
		destination_plan: closing.destination_plan,
		dispatch_note_number: closing.dispatch_note_number || null,
		dispatched_at: closing.dispatched_at || null,
		observations: closing.observations || null,
		bulls: rows.map((row) => ({
			caravan_id: row.caravan_id,
			scrotal_circumference_cm: numberOf(row.scrotal_circumference),
			body_condition_score: numberOf(row.body_condition_score),
			libido: row.libido,
			aplomo_notes: row.aplomo_notes || null,
			observations: row.observations || null,
			prepuce_scrape: row.prepuce_scrape,
			prepuce_scrape_tube: row.prepuce_scrape ? row.prepuce_scrape_tube : null,
			blood_serology: row.blood_serology,
			blood_serology_tube: row.blood_serology ? row.blood_serology_tube : null
		}))
	};
}

const HOURS_FOR_ONE_ACT = 72;
const HOURS_STANDING = 24 * 30;

/**
 * ADR-16 / ADR-23: a grant for this one act, valid for 72 hours (§11.7), unless the operator
 * deliberately widened it to the professional's standing access. If it expires before the
 * professional signs, it is reissued; an act nobody ever signs is voided with a reason, never
 * reassigned to somebody else.
 */
export function toSignatureLinkPayload(
	actId: number,
	veterinarianId: number,
	{ recipient_email, signature_link_scope }: EvaluationSheetClosing
): IssueVeterinaryPortalTokenInput {
	const email = recipient_email.trim();
	const isStanding = signature_link_scope === 'STANDING';

	return {
		veterinarian_id: veterinarianId,
		diagnostic_protocol_id: isStanding ? null : actId,
		ttl_hours: isStanding ? HOURS_STANDING : HOURS_FOR_ONE_ACT,
		max_uses: null,
		label: isStanding ? 'Acceso del profesional — todas sus actas' : 'Firma de acta de manga',
		send_email: email !== '',
		recipient_email: email || null
	};
}
