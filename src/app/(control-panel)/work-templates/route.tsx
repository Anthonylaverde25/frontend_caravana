import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import { WorkTemplatesHubToXimonRedirect } from '@/ui/ximon/components/LegacyXimonRedirects';

/** "Plantillas & OCR" moved into XIMON: scanning is a flow there, the gallery a dialog. */
const route: FuseRouteItemType = {
	path: 'work-templates',
	element: <WorkTemplatesHubToXimonRedirect />
};

export default route;
