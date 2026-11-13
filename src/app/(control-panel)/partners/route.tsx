import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import RequirePermission from '@/components/access/RequirePermission';
import { Permission } from '@/core/access/permissions';

const PartnersView = lazy(() => import('src/ui/partners/views/PartnersView'));
const PartnerDetailView = lazy(() => import('src/ui/partners/views/PartnerDetailView'));

const PARTNER_PERMISSIONS = [
	Permission.SUPPLIERS_VIEW,
	Permission.CUSTOMERS_VIEW,
	Permission.PURCHASES_VIEW,
	Permission.SALES_VIEW
];

/**
 * "Clientes y proveedores" and the partner's dedicated detail sheet (/partners/:partnerId).
 */
const route: FuseRouteItemType = {
	path: 'partners',
	children: [
		{
			index: true,
			element: (
				<RequirePermission permission={PARTNER_PERMISSIONS}>
					<PartnersView />
				</RequirePermission>
			)
		},
		{
			path: ':partnerId',
			element: (
				<RequirePermission permission={PARTNER_PERMISSIONS}>
					<PartnerDetailView />
				</RequirePermission>
			)
		}
	]
};

export default route;
