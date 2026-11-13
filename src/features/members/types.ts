/** "Usuarios y permisos" as the API returns it (GET /company/members, /company/access-catalog). */

export type RoleCode = 'OWNER' | 'ADMIN' | 'FOREMAN' | 'VETERINARIAN';

export interface PermissionGrant {
	id: number;
	code: string;
	name: string;
	reason: string | null;
	starts_at: string;
	expires_at: string | null;
	granted_by: string | null;
}

export interface CompanyMember {
	/** The membership id (company_user), the one the member endpoints take. */
	id: number;
	user: { id: number; name: string; email: string };
	role: { code: RoleCode; name: string; rank: number };
	is_self: boolean;
	/** Created with an initial password not replaced yet. */
	must_change_password: boolean;
	/** The rank rules allow the viewer to change this member; otherwise `blocked_reason` says why. */
	can_manage: boolean;
	blocked_reason: string | null;
	grants: PermissionGrant[];
}

export interface PendingInvitation {
	id: number;
	email: string;
	role: { code: RoleCode | null; name: string | null };
	expires_at: string;
}

export interface CompanyMembers {
	members: CompanyMember[];
	invitations: PendingInvitation[];
}

export interface CatalogPermission {
	code: string;
	action: string;
	name: string;
}

export interface CatalogSubmodule {
	code: string;
	name: string;
	permissions: CatalogPermission[];
}

export interface CatalogModule {
	code: string;
	name: string;
	submodules: CatalogSubmodule[];
}

export interface AccessCatalog {
	modules: CatalogModule[];
	roles: { code: RoleCode; name: string; rank: number; permissions: string[] }[];
	/** The roles the viewer may assign. */
	assignable_roles: RoleCode[];
	/** The single permissions the viewer may grant (those they hold, minus the role-only ones). */
	grantable_permissions: string[];
}

export interface InviteResult {
	invitation: PendingInvitation;
	/** Shown once: only its hash is stored. */
	accept_url: string;
	mail_sent: boolean;
	mail_error: string | null;
}
