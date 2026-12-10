import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const HerdHubView = lazy(() => import('src/ui/herd/views/HerdHubView'));

/**
 * Hacienda Propia, design B2 under evaluation: the paddocks with their batches on the left and the
 * chosen paddock or batch on the right. Same tabs as /herd; only "Lotes & Caravanas" changes.
 */
const route: FuseRouteItemType = {
	path: 'herd-b2',
	element: (
		<RequirePermission permission={Permission.HERD_BATCHES_VIEW}>
			<HerdHubView batchesLayout="navigator" />
		</RequirePermission>
	)
};

export default route;
