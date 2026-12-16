import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const PaddocksView = lazy(() => import('src/ui/paddocks/views/PaddocksView'));

/** "Potreros": standalone Home route sharing HomeViewHeader with XIMON, Dashboard and Tasks. */
const route: FuseRouteItemType = {
	path: 'paddocks',
	element: (
		<RequirePermission permission={Permission.HERD_BATCHES_VIEW}>
			<PaddocksView homeMode />
		</RequirePermission>
	)
};

export default route;
