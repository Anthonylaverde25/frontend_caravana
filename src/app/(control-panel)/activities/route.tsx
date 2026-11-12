import { lazy } from 'react';
import { Navigate } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';

const MovementSheetView = lazy(() => import('src/ui/activities/views/MovementSheetView'));
const LegacyTransferRedirect = lazy(() => import('src/ui/activities/components/transfer/LegacyTransferRedirect'));

/**
 * The Activities page route.
 * Canonical list is now located under Hacienda Propia Hub (/herd?tab=production).
 */
const route: FuseRouteItemType[] = [
    {
        path: 'activities',
        element: <Navigate to="/herd?tab=production" replace />
    },
    {
        path: 'activities/sheet/:stageId',
        element: <MovementSheetView />
    },
    {
        // The old transfer page: a transfer is now built on the production sheet
        // (`/herd?tab=production&transferBatch=:id`) and an order is worked from its drawer.
        path: 'activities/batches/:batchId/transfer',
        element: <LegacyTransferRedirect />
    }
];

export default route;
