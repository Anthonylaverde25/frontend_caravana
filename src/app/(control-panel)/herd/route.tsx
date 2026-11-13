import { lazy } from 'react';
import { Navigate } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const HerdHubView = lazy(() => import('src/ui/herd/views/HerdHubView'));
const HerdBatchView = lazy(() => import('src/ui/herd/views/HerdBatchView'));
const BulkWeightView = lazy(() => import('../livestock/records/BulkWeightView'));
const WeightControlSheetView = lazy(() => import('../livestock/records/WeightControlSheetView'));

/**
 * Own herd: consolidated Hub with Lotes & Caravanas, Planilla de Producción, and Movement History,
 * plus batch operational screens (bulk weighing, control sheet).
 */
const route: FuseRouteItemType = {
	path: 'herd',
	children: [
		{
			index: true,
			element: (
				<RequirePermission permission={Permission.HERD_BATCHES_VIEW}>
					<HerdHubView />
				</RequirePermission>
			)
		},
		{
			path: 'movements',
			element: <Navigate to="/herd?tab=movements" replace />
		},
		{
			// A batch id, or "unassigned" for the caravans in no batch.
			path: 'batches/:batchId',
			element: (
				<RequirePermission permission={Permission.HERD_BATCHES_VIEW}>
					<HerdBatchView />
				</RequirePermission>
			)
		},
		{
			path: 'batches/:batchId/bulk-weight',
			element: (
				<RequirePermission permission={Permission.HERD_WEIGHINGS_WRITE}>
					<BulkWeightView />
				</RequirePermission>
			)
		},
		{
			// One batch id, or several separated by commas (one sheet per batch).
			path: 'batches/:batchId/weight-sheet',
			element: (
				<RequirePermission permission={Permission.HERD_WEIGHINGS_VIEW}>
					<WeightControlSheetView />
				</RequirePermission>
			)
		}
	]
};

export default route;
