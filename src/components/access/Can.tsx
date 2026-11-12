import React, { ReactNode } from 'react';
import type { PermissionRequirement } from '@/core/access/permissions';
import { useCan } from '@/features/access/useCan';

interface CanProps {
	/** One code, or a list where any of them is enough. */
	permission: PermissionRequirement;
	children: ReactNode;
	/** What to render without the permission; nothing by default (actions are hidden, not disabled). */
	fallback?: ReactNode;
}

/** Renders its children only when the member holds the permission in the active company. */
export const Can: React.FC<CanProps> = ({ permission, children, fallback = null }) => {
	const can = useCan();

	return <>{can(permission) ? children : fallback}</>;
};

export default Can;
