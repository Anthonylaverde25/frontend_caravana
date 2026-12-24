import { useLocation } from 'react-router';
import useHasModuleNavigation from './useHasModuleNavigation';
import useModules from './useModules';

/** True on a screen the module menu opens: the header and the menu already say where one is. */
export default function useIsMenuScreen(): boolean {
	const hasModuleNavigation = useHasModuleNavigation();
	const { activeScreen } = useModules();
	const { pathname } = useLocation();

	if (!hasModuleNavigation || !activeScreen) return false;

	return [activeScreen.url, ...activeScreen.sections.map((section) => section.url.split('?')[0])].includes(pathname);
}
