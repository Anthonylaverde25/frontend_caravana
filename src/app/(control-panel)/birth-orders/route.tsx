import { lazy } from 'react';
import { Navigate } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const BirthOrdersView = lazy(() => import('src/ui/birth-orders/views/BirthOrdersView'));
const BirthOrderConfirmView = lazy(() => import('src/ui/birth-orders/views/BirthOrderConfirmView'));

/**
 * Birth orders in both directions: the list (an order opens in a drawer, `?orderId=`), a new order
 * issued before the calving rounds and calvings registered after them, each in a full-screen dialog
 * over the list. A new order (`/new`, `?batchId=` preselects a batch) ends in its confirmation
 * (`/new/confirm`, `?orderId=` reopens a draft); a registration (`/register`, `?batchId=` scopes it
 * to a batch) is one screen and creates its order already executed.
 */
const route: FuseRouteItemType[] = [
  {
    path: 'birth-orders',
    element: (
      <RequirePermission permission={Permission.BREEDING_BIRTHS_VIEW}>
        <BirthOrdersView />
      </RequirePermission>
    )
  },
  {
    path: 'birth-orders/new',
    element: (
      <RequirePermission permission={Permission.BREEDING_BIRTHS_WRITE}>
        <BirthOrdersView starting="order" />
      </RequirePermission>
    )
  },
  {
    path: 'birth-orders/new/confirm',
    element: (
      <RequirePermission permission={Permission.BREEDING_BIRTHS_WRITE}>
        <BirthOrderConfirmView />
      </RequirePermission>
    )
  },
  {
    path: 'birth-orders/register',
    element: (
      <RequirePermission permission={Permission.BREEDING_BIRTHS_WRITE}>
        <BirthOrdersView starting="register" />
      </RequirePermission>
    )
  },
  {
    // The registration was two steps; it is one screen now.
    path: 'birth-orders/register/confirm',
    element: <Navigate to="/birth-orders/register" replace />
  }
];

export default route;
