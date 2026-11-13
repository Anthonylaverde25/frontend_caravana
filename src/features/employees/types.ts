import type { RoleCode } from '@/features/members/types';

/** A person on the active company's staff; `access` is present only when they are also a user. */
export interface CompanyEmployee {
	id: number;
	first_name: string;
	last_name: string;
	phone: string;
	access: { email: string; role: { code: RoleCode; name: string } } | null;
}
