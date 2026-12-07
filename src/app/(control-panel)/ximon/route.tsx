import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';

const AssistantWorkspaceView = lazy(() => import('src/ui/assistant/views/AssistantWorkspaceView'));
const XimonHistoryView = lazy(() => import('src/ui/ximon/views/XimonHistoryView'));
const XimonSheetView = lazy(() => import('src/ui/ximon/views/XimonSheetView'));

/**
 * XIMON: the landing page for the AI work. /ximon holds the conversations (charts and tables over the
 * records), /ximon/historial lists the saved ones and /ximon/planilla/:code reads a field sheet and
 * reviews it before it is saved.
 */
const routes: FuseRouteItemType[] = [
	{
		path: 'ximon',
		element: <AssistantWorkspaceView />
	},
	{
		path: 'ximon/historial',
		element: <XimonHistoryView />
	},
	{
		path: 'ximon/planilla/:code?',
		element: <XimonSheetView />
	}
];

export default routes;
