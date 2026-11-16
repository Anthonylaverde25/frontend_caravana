import { lazy } from 'react';
import { Navigate, useLocation } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const CalvesHubView = lazy(() => import('src/ui/gestation/views/CalvesHubView'));
const WeaningOrderFormView = lazy(() => import('src/ui/weaning-orders/views/WeaningOrderFormView'));

/** The list lives in the second tab of the hub; `?orderId=` and the rest of the query travel along. */
function WeaningOrdersRedirect() {
  const params = new URLSearchParams(useLocation().search);
  params.set('tab', 'orders');

  return <Navigate to={`/gestation/births?${params.toString()}`} replace />;
}

/**
 * Weaning orders in both directions: the list is the second tab of "Crías al pie y destete"
 * (`/weaning-orders` redirects there; an order opens in a drawer, `?orderId=`), a new order issued
 * before the chute and a weaning registered after it. Each one starts in a full-screen dialog over
 * that view (`/new`, `/register`: calves, batch, type). A registration — which declares the new
 * category of each calf on its grid — and a new order or a draft are confirmed in a modal over the
 * dialog; only an order that declares the C/S of each calf still ends in `/new/confirm`.
 * `/register/confirm` is gone: an old link lands back on the registration.
 */
const route: FuseRouteItemType[] = [
  {
    path: 'weaning-orders',
    element: (
      <RequirePermission permission={Permission.BREEDING_WEANING_VIEW}>
        <WeaningOrdersRedirect />
      </RequirePermission>
    )
  },
  {
    path: 'weaning-orders/new',
    element: (
      <RequirePermission permission={Permission.BREEDING_WEANING_WRITE}>
        <CalvesHubView tab="orders" starting="order" />
      </RequirePermission>
    )
  },
  {
    path: 'weaning-orders/new/confirm',
    element: (
      <RequirePermission permission={Permission.BREEDING_WEANING_WRITE}>
        <WeaningOrderFormView mode="order" />
      </RequirePermission>
    )
  },
  {
    path: 'weaning-orders/register',
    element: (
      <RequirePermission permission={Permission.BREEDING_WEANING_WRITE}>
        <CalvesHubView tab="orders" starting="register" />
      </RequirePermission>
    )
  },
  {
    path: 'weaning-orders/register/confirm',
    element: (
      <Navigate to="/weaning-orders/register" replace />
    )
  }
];

export default route;
