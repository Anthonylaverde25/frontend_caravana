import { Navigate, useLocation } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';

/**
 * Legacy route redirect: preserves any search parameters and redirects to the
 * paternity tab within the Calves Hub (/gestation/births?tab=paternity).
 */
function PaternityRedirect() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  params.set('tab', 'paternity');
  return <Navigate to={`/gestation/births?${params.toString()}`} replace />;
}

const route: FuseRouteItemType = {
  path: 'gestation/paternity',
  element: <PaternityRedirect />
};

export default route;
