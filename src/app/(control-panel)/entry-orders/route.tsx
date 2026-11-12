import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const EntryOrdersView = lazy(() => import('src/ui/entry-orders/views/EntryOrdersView'));
const RegisterEntryConfirmView = lazy(() => import('src/ui/entry-orders/views/RegisterEntryConfirmView'));

/**
 * Entry orders of external livestock: the tray (an order opens in a drawer, `?orderId=`) and the
 * confirmation of "Registrar ingreso", where the DTE already in hand is loaded with the troop
 * declared in the dialog (it arrives as navigation state).
 */
const route: FuseRouteItemType[] = [
	{
		path: 'entry-orders',
		element: (
			<RequirePermission permission={[Permission.PURCHASES_VIEW, Permission.HERD_ORDERS_VIEW]}>
				<EntryOrdersView />
			</RequirePermission>
		)
	},
	{
		path: 'entry-orders/register/confirm',
		element: (
			<RequirePermission permission={Permission.PURCHASES_WRITE}>
				<RegisterEntryConfirmView />
			</RequirePermission>
		)
	}
];

export default route;
