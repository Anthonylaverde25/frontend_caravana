import { Navigate, useLocation } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';

/**
 * Legacy route redirect: preserves any query parameters (?orderId=, ?batchId=)
 * and navigates to the canonical services hub (/gestation/services/conventional).
 */
function ServiceOrdersRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/gestation/services/conventional${search}`} replace />;
}

const route: FuseRouteItemType = {
  path: 'gestation/service-orders',
  element: <ServiceOrdersRedirect />
};

export default route;
