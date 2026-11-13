import { lazy } from 'react';
import { Navigate } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const BullClinicalHistoryView = lazy(() => import('src/ui/gestation/views/BullClinicalHistoryView'));

/**
 * The Pre-Service and Bull Health Evaluation page routes.
 * Canonical location is under the consolidated Sanidad & Veterinaria Hub (/health?tab=pre-service).
 */
const routes: FuseRouteItemType[] = [
  {
    path: 'gestation/pre-service',
    element: <Navigate to="/health?tab=pre-service" replace />,
  },
  {
    path: 'gestation/pre-service/:caravanId',
    element: (
      <RequirePermission permission={Permission.HEALTH_EVALUATIONS_VIEW}>
        <BullClinicalHistoryView />
      </RequirePermission>
    ),
  },
];

export default routes;
