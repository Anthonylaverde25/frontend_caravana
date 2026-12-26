import type { Invitation, InvitationAcceptance, MemberPerson } from '../entities/Invitation';

const MIN_PASSWORD_LENGTH = 8;

export const isPasswordReady = (password: string, confirmation: string): boolean =>
	password.length >= MIN_PASSWORD_LENGTH && password === confirmation;

/** A member says who they are; a veterinarian, only the name they sign with. */
export const buildAcceptance = (
	invitation: Pick<Invitation, 'kind'> | null,
	answers: { name: string; person: MemberPerson; password: string; confirmation: string }
): InvitationAcceptance => ({
	...(invitation?.kind === 'member' ? answers.person : { name: answers.name }),
	password: answers.password,
	password_confirmation: answers.confirmation
});
