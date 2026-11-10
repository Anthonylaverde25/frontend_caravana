import { Navigate, useLocation } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';

/**
 * Legacy route redirect: preserves any search parameters and redirects to the
 * weaning batches tab within the Calves Hub (/gestation/births?tab=batches).
 */
function WeaningBatchesRedirect() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  params.set('tab', 'batches');
  return <Navigate to={`/gestation/births?${params.toString()}`} replace />;
}

const route: FuseRouteItemType = {
  path: 'gestation/weaning-batches',
  element: <WeaningBatchesRedirect />
};

export default route;
