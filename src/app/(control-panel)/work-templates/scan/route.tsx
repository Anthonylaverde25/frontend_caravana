import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import { WorkTemplateScanToXimonRedirect } from '@/ui/ximon/components/LegacyXimonRedirects';

/** Sheet scanning moved to XIMON's sheet flow (/ximon/planilla/:code). */
const route: FuseRouteItemType = {
	path: 'work-templates/scan/:code?',
	element: <WorkTemplateScanToXimonRedirect />
};

export default route;
