import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const PaddocksView = lazy(() => import('src/ui/paddocks/views/PaddocksView'));
const PaddockProfileView = lazy(() => import('src/ui/paddocks/views/PaddockProfileView'));

/**
 * "Potreros": standalone Home route sharing HomeViewHeader with XIMON, Dashboard and Tasks, and the
 * page of each paddock.
 */
const route: FuseRouteItemType = {
	path: 'paddocks',
	children: [
		{
			index: true,
			element: (
				<RequirePermission permission={Permission.HERD_BATCHES_VIEW}>
					<PaddocksView homeMode />
				</RequirePermission>
			)
		},
		{
			path: ':paddockId',
			element: (
				<RequirePermission permission={Permission.HERD_BATCHES_VIEW}>
					<PaddockProfileView />
				</RequirePermission>
			)
		}
	]
};

export default route;
