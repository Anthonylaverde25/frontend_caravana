import { lazy } from 'react';
import { FuseRouteItemType } from '@fuse/utils/FuseUtils';

const TasksView = lazy(() => import('src/ui/tasks/views/TasksView'));

/** "Tareas": open to every member of the company for now (no module permission yet). */
const route: FuseRouteItemType = {
	path: 'tasks',
	element: <TasksView />
};

export default route;
