import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const AdministrativeBatchesView = lazy(() => import('src/ui/internal-batches/views/AdministrativeBatchesView'));

/**
 * Lotes Administrativos Hub route:
 * Unifies Consumo, Muertes, Egresos, Cuarentena, and Reserva.
 */
const route: FuseRouteItemType = {
	path: 'internal-batches',
	element: (
		<RequirePermission permission={Permission.HERD_BATCHES_VIEW}>
			<AdministrativeBatchesView />
		</RequirePermission>
	)
};

export default route;
