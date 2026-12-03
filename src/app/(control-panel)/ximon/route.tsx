import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';

const AssistantWorkspaceView = lazy(() => import('src/ui/assistant/views/AssistantWorkspaceView'));
const XimonSheetView = lazy(() => import('src/ui/ximon/views/XimonSheetView'));

/**
 * XIMON: one route for the AI work. /ximon holds the conversations (charts and tables over the
 * records); /ximon/planilla/:code reads a field sheet and reviews it before it is saved.
 */
const routes: FuseRouteItemType[] = [
	{
		path: 'ximon',
		element: <AssistantWorkspaceView />
	},
	{
		path: 'ximon/planilla/:code?',
		element: <XimonSheetView />
	}
];

export default routes;
