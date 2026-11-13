import { Navigate, useLocation } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

/**
 * Legacy route redirect: preserves any query parameters (?orderId=, ?closeOrder=)
 * and navigates to the canonical services hub.
 */
function GestationTactoRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/gestation/services/conventional${search}`} replace />;
}

const route: FuseRouteItemType = {
  path: 'gestation/tacto',
  element: (
      <RequirePermission permission={Permission.BREEDING_DIAGNOSIS_VIEW}>
        <GestationTactoRedirect />
      </RequirePermission>
    )
};

export default route;
