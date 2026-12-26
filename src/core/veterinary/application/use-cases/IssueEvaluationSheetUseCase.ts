import type {
	EvaluationSheetClosing,
	EvaluationSheetHeader,
	EvaluationSheetRow
} from '../../domain/entities/EvaluationSheet';
import { EvaluationSheetRejectedError } from '../../domain/errors/EvaluationSheetErrors';
import type { IEvaluationSheetRepository } from '../../domain/repositories/IEvaluationSheetRepository';
import { toActPayload, toSignatureLinkPayload } from '../../domain/rules/evaluationSheet';
import type { DiagnosticProtocol, IssuedPortalToken, VeterinaryPortalAccessToken } from '../../domain/VeterinaryTypes';

export interface IssueEvaluationSheetInput {
	rows: EvaluationSheetRow[];
	header: EvaluationSheetHeader;
	closing: EvaluationSheetClosing;
	/** The access to all their acts the professional already holds, if any. */
	standingGrant?: VeterinaryPortalAccessToken;
	/** The act as soon as it is issued: its delivery may still fail. */
	onIssued: (act: DiagnosticProtocol) => void;
}

/** How the act reached who signs it. */
export type SheetDelivery =
	| { kind: 'INBOX' }
	| { kind: 'ALREADY_OPEN'; expiresAt: string }
	| { kind: 'LINK'; issued: IssuedPortalToken }
	| { kind: 'LINK_FAILED'; reason: string | null };

/**
 * Closes the chute sheet: issues the act, and then delivers it for signature (ADR-23: the system
 * never waits for the professional to stumble upon it). Without an act nothing is delivered; an
 * act whose link failed stands, and only its delivery is left to do.
 */
export class IssueEvaluationSheetUseCase {
	constructor(private readonly repository: IEvaluationSheetRepository) {}

	async execute(input: IssueEvaluationSheetInput): Promise<SheetDelivery> {
		const { rows, header, closing, standingGrant, onIssued } = input;
		const act = await this.repository.issueAct(toActPayload(rows, header, closing));
		onIssued(act);

		if (closing.signature_delivery !== 'SIGNATURE_LINK') return { kind: 'INBOX' };

		// The professional already holds a standing key: no other one is cut.
		if (closing.signature_link_scope === 'STANDING' && standingGrant) {
			return { kind: 'ALREADY_OPEN', expiresAt: standingGrant.expires_at };
		}

		try {
			const link = toSignatureLinkPayload(act.id, Number(header.veterinarian_id), closing);

			return { kind: 'LINK', issued: await this.repository.issueSignatureLink(link) };
		} catch (error) {
			return { kind: 'LINK_FAILED', reason: error instanceof EvaluationSheetRejectedError ? error.reason : null };
		}
	}
}
