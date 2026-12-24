import { useMemo } from 'react';
import { useLocation } from 'react-router';
import { useCan } from '@/features/access/useCan';
import useNavigationItems from '../../components/navigation/hooks/useNavigationItems';
import { type AppModule, findActive, type ModuleScreen, SETTINGS_MODULE, toModules } from './moduleNavigation';

interface ModulesState {
	/** The modules the member can open, without Configuración, which the rail draws apart. */
	modules: AppModule[];
	activeModule: AppModule | null;
	activeScreen: ModuleScreen | null;
}

/** The modules of the app for this member, and the one on screen. */
export default function useModules(): ModulesState {
	const { data: navigation } = useNavigationItems();
	const can = useCan();
	const { pathname } = useLocation();
	const modules = useMemo(() => toModules(navigation, can), [navigation, can]);

	return useMemo(() => {
		const active = findActive([...modules, SETTINGS_MODULE], pathname);

		return { modules, activeModule: active?.module ?? null, activeScreen: active?.screen ?? null };
	}, [modules, pathname]);
}
