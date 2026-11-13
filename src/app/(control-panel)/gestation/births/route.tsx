import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const CalvesHubView = lazy(() => import('src/ui/gestation/views/CalvesHubView'));

/**
 * "Crías al pie y destete", first tab: the calves still nursing. The weaning orders are its second
 * tab, at `/weaning-orders`.
 */
const route: FuseRouteItemType = {
  path: 'gestation/births',
  element: (
      <RequirePermission permission={[Permission.BREEDING_BIRTHS_VIEW, Permission.BREEDING_WEANING_VIEW]}>
        <CalvesHubView tab="at-foot" />
      </RequirePermission>
    )
};

export default route;
