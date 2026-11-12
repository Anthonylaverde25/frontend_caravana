import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const OrdersToExecuteView = lazy(() => import('src/ui/orders-to-execute/views/OrdersToExecuteView'));

/**
 * The tray of orders the field carries out (herd.orders): purchases to receive, sales to load and
 * animals to move.
 */
const route: FuseRouteItemType = {
	path: 'orders-to-execute',
	element: (
		<RequirePermission permission={Permission.HERD_ORDERS_VIEW}>
			<OrdersToExecuteView />
		</RequirePermission>
	)
};

export default route;
