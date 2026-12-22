import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const PaddocksTableView = lazy(() => import('src/ui/paddocks/views/PaddocksTableView'));
const PaddockProfileView = lazy(() => import('src/ui/paddocks/views/PaddockProfileView'));

/**
 * Paddocks, table design under evaluation beside /paddocks: every paddock as a row, and each one
 * with its own page, built like the batch page.
 */
const route: FuseRouteItemType = {
	path: 'paddocks-2',
	children: [
		{
			index: true,
			element: (
				<RequirePermission permission={Permission.HERD_BATCHES_VIEW}>
					<PaddocksTableView />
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
