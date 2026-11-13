import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const GestationPedigreeView = lazy(() => import('src/ui/gestation/views/GestationPedigreeView'));
const PedigreeGraphView = lazy(() => import('src/ui/gestation/views/PedigreeGraphView'));
const CaravanPedigreeDetailView = lazy(() => import('src/ui/gestation/views/CaravanPedigreeDetailView'));

/**
 * The Gestation Pedigree Routes (List, Full Graph Explorer and Dedicated Animal Detail).
 */
const routes: FuseRouteItemType[] = [
  {
    path: 'gestation/pedigree',
    element: (
      <RequirePermission permission={Permission.HERD_ANIMALS_VIEW}>
        <GestationPedigreeView />
      </RequirePermission>
    )
  },
  {
    path: 'gestation/pedigree/grafo',
    element: (
      <RequirePermission permission={Permission.HERD_ANIMALS_VIEW}>
        <PedigreeGraphView />
      </RequirePermission>
    )
  },
  {
    path: 'gestation/pedigree/:caravanId',
    element: (
      <RequirePermission permission={Permission.HERD_ANIMALS_VIEW}>
        <CaravanPedigreeDetailView />
      </RequirePermission>
    )
  }
];

export default routes;
