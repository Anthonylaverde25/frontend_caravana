import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const GestationListView = lazy(() => import('src/ui/gestation/views/GestationListView'));

/**
 * The Gestation List page route.
 */
const route: FuseRouteItemType = {
  path: 'gestation/list',
  element: (
      <RequirePermission permission={[Permission.BREEDING_DIAGNOSIS_VIEW, Permission.BREEDING_BIRTHS_VIEW]}>
        <GestationListView />
      </RequirePermission>
    )
};

export default route;
