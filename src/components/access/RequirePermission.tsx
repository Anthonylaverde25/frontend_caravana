import React, { ReactNode } from 'react';
import type { PermissionRequirement } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';
import AccessDenied from './AccessDenied';

interface RequirePermissionProps {
	permission: PermissionRequirement;
	children: ReactNode;
}

/**
 * Route guard: a URL typed by hand still lands on "No tenés acceso" when the role does not open
 * it. The menu hides the entry; this closes the door. The API answers 403 either way.
 */
export const RequirePermission: React.FC<RequirePermissionProps> = ({ permission, children }) => {
	const can = useCan();

	return can(permission) ? <>{children}</> : <AccessDenied />;
};

export default RequirePermission;
