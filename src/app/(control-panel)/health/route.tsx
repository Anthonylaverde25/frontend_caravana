import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { HEALTH_ANY_VIEW } from '@/core/access/permissions';

const HealthHubView = lazy(() => import('src/ui/health/views/HealthHubView'));

/**
 * Health & Veterinary Management Hub:
 * Unifies Pre-Service bull evaluations, Diagnostic Protocols, and Veterinary Portals.
 */
const route: FuseRouteItemType = {
	path: 'health',
	element: (
		<RequirePermission permission={HEALTH_ANY_VIEW}>
			<HealthHubView />
		</RequirePermission>
	)
};

export default route;
