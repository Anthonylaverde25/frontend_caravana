import { lazy } from 'react';
import { Navigate } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const TransferOrdersView = lazy(() => import('src/ui/transfer-orders/views/TransferOrdersView'));

/**
 * The list of transfer orders, in every state. An order opens in a drawer over the list,
 * addressable with `?orderId=`. "Registrar transferencia" is the transfer sheet in its register
 * mode: the old address opens the source picker that leads to it.
 */
const route: FuseRouteItemType[] = [
  {
    path: 'transfer-orders',
    element: (
      <RequirePermission permission={[Permission.HERD_TRANSFERS_VIEW, Permission.HERD_ORDERS_VIEW]}>
        <TransferOrdersView />
      </RequirePermission>
    )
  },
  {
    path: 'transfer-orders/register',
    element: <Navigate to="/transfer-orders?register=1" replace />
  }
];

export default route;
