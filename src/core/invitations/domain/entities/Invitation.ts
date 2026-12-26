export interface Invitation {
	/** A veterinarian's (portal) or a member's (a role in the company). */
	kind?: 'veterinarian' | 'member';
	company_name?: string | null;
	role_name?: string | null;
	email: string;
	veterinarian_name: string | null;
	license_number: string | null;
	expires_at: string;
}

/** Who joins the staff: a member's invitation registers the person as an employee of the company. */
export interface MemberPerson {
	first_name: string;
	last_name: string;
	phone: string;
}

/** What the person answers an invitation with. The password is only theirs. */
export type InvitationAcceptance = ({ name: string } | MemberPerson) & {
	password: string;
	password_confirmation: string;
};
