import { FuseRouteItemType } from '@fuse/utils/FuseUtils';
import { AssistantToXimonRedirect } from '@/ui/ximon/components/LegacyXimonRedirects';

/** Análisis XIMON moved to /ximon, where it shares the flow tabs with the field sheets. */
const route: FuseRouteItemType = {
	path: 'assistant',
	element: <AssistantToXimonRedirect />
};

export default route;
