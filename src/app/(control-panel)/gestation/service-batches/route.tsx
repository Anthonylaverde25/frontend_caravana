import { Navigate } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';

/**
 * Former "Lotes de servicio" listing. A service is now an order started on an operational batch,
 * so the old address lands on the canonical services hub.
 */
const route: FuseRouteItemType = {
  path: 'gestation/service-batches',
  element: <Navigate to="/gestation/services/conventional" replace />
};

export default route;
