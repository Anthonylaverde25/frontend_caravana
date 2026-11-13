import { FuseSettingsConfigType } from '@fuse/core/FuseSettings/FuseSettings';
import { FuseAuthUser } from '@fuse/core/FuseAuthProvider/types/FuseAuthUser';
import { PartialDeep } from 'type-fest';

export type Company = {
	id: number;
	name: string;
	renspa?: string;
	location?: string;
	is_active: boolean;
	role: string;
	role_name?: string | null;
	permissions?: string[];
};

/**
 * The type definition for a user object.
 */
export type User = FuseAuthUser & {
	id: string;
	role: string[] | string | null;
	displayName: string;
	photoURL?: string;
	email?: string;
	shortcuts?: string[];
	settings?: PartialDeep<FuseSettingsConfigType>;
	loginRedirectUrl?: string; // The URL to redirect to after login.
	companies?: Company[];
	/** Created with an initial password not replaced yet (ProvisionalPasswordGate). */
	must_change_password?: boolean;
};
