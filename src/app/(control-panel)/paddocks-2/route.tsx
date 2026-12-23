import { redirect } from 'react-router';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import { paddockProfilePath, PADDOCKS_ROUTE } from '@/ui/ximon/ximonRoutes';

/** The table design tried here became /paddocks: links saved to this path keep working. */
const route: FuseRouteItemType = {
	path: 'paddocks-2',
	children: [
		{ index: true, loader: () => redirect(PADDOCKS_ROUTE) },
		{ path: ':paddockId', loader: ({ params }) => redirect(paddockProfilePath(Number(params.paddockId))) }
	]
};

export default route;
