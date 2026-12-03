import { Navigate, useLocation, useParams } from 'react-router';
import { PRINTABLE_SHEETS_PARAM, XIMON_ROUTE, ximonSheetPath } from '../ximonRoutes';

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

/** /work-templates → /ximon; its old gallery tab opens the "Planillas para imprimir" dialog. */
export function WorkTemplatesHubToXimonRedirect() {
	const { search } = useLocation();
	const showsGallery = new URLSearchParams(search).get('tab') === 'gallery';

	return (
		<Navigate
			to={showsGallery ? `${XIMON_ROUTE}?${PRINTABLE_SHEETS_PARAM}=1` : XIMON_ROUTE}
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
