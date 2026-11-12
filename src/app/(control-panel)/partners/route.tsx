import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const PartnersView = lazy(() => import('src/ui/partners/views/PartnersView'));

/**
 * "Clientes y proveedores".
 */
const route: FuseRouteItemType = {
	path: 'partners',
	element: (
		<RequirePermission
			permission={[
				Permission.SUPPLIERS_VIEW,
				Permission.CUSTOMERS_VIEW,
				Permission.PURCHASES_VIEW,
				Permission.SALES_VIEW
			]}
		>
			<PartnersView />
		</RequirePermission>
	)
};

export default route;
