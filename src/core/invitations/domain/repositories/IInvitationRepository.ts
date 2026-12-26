import type { Invitation, InvitationAcceptance } from '../entities/Invitation';

/** Invitations as who received them sees them, by the token of their link. A refusal is an `InvitationRejectedError`. */
export interface IInvitationRepository {
	find(token: string): Promise<Invitation | null>;
	accept(token: string, acceptance: InvitationAcceptance): Promise<void>;
}
