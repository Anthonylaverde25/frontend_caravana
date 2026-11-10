import { Navigate, useLocation } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';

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
  element: <GestationTactoRedirect />
};

export default route;
