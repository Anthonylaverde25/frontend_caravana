import { Navigate, useLocation, useParams } from 'react-router';
import { settingsSectionPath } from '@/ui/settings/config/settingsNavigation';
import { XIMON_ROUTE, ximonSheetPath } from '../ximonRoutes';

/** /assistant?c=… → /ximon?c=… (saved links to a conversation keep working). */
export function AssistantToXimonRedirect() {
	const { search } = useLocation();

	return (
		<Navigate
			to={`${XIMON_ROUTE}${search}`}
			replace
		/>
	);
}

/** /work-templates → /ximon; its old gallery tab goes to the printable sheets in Settings. */
export function WorkTemplatesHubToXimonRedirect() {
	const { search } = useLocation();
	const showsGallery = new URLSearchParams(search).get('tab') === 'gallery';

	return (
		<Navigate
			to={showsGallery ? settingsSectionPath('work-templates') : XIMON_ROUTE}
			replace
		/>
	);
}

/** /work-templates/scan/:code → /ximon/planilla/:code. */
export function WorkTemplateScanToXimonRedirect() {
	const { code } = useParams<{ code?: string }>();
	const { search } = useLocation();

	return (
		<Navigate
			to={`${ximonSheetPath(code)}${search}`}
			replace
		/>
	);
}
