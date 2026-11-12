import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const ExitOrdersView = lazy(() => import('src/ui/exit-orders/views/ExitOrdersView'));

/**
 * The exit orders (egreso plan v5, 06 §2): the tray, with the order in a drawer (`?orderId=`). Each
 * load starts in a full-screen dialog over the tray, like "Nueva orden de destete": issue, edit,
 * execute or register.
 */
const route: FuseRouteItemType[] = [
	{
		path: 'exit-orders',
		element: (
			<RequirePermission permission={[Permission.SALES_VIEW, Permission.HERD_ORDERS_VIEW]}>
				<ExitOrdersView />
			</RequirePermission>
		)
	},
	{
		path: 'exit-orders/new',
		element: (
			<RequirePermission permission={Permission.SALES_WRITE}>
				<ExitOrdersView starting="issue" />
			</RequirePermission>
		)
	},
	{
		path: 'exit-orders/register',
		element: (
			<RequirePermission permission={Permission.SALES_WRITE}>
				<ExitOrdersView starting="register" />
			</RequirePermission>
		)
	},
	{
		path: 'exit-orders/:id/edit',
		element: (
			<RequirePermission permission={Permission.SALES_WRITE}>
				<ExitOrdersView starting="issue" />
			</RequirePermission>
		)
	},
	{
		path: 'exit-orders/:id/execute',
		element: (
			<RequirePermission permission={Permission.HERD_ORDERS_EXECUTE}>
				<ExitOrdersView starting="execute" />
			</RequirePermission>
		)
	}
];

export default route;
