import type { FuseNavItemType, FuseNavSectionType } from '@fuse/core/FuseNavigation/types/FuseNavItemType';
import { type PermissionRequirement } from '@/core/access/permissions';

export interface ModuleScreen {
	id: string;
	title: string;
	url: string;
	matches: readonly string[];
	sections: readonly FuseNavSectionType[];
}

export interface AppModule {
	id: string;
	title: string;
	icon: string;
	screens: ModuleScreen[];
}

export const SETTINGS_MODULE: AppModule = {
	id: 'settings',
	title: 'Configuración',
	icon: 'heroicons-outline:cog-6-tooth',
	screens: [
		{
			id: 'settings.home',
			title: 'Configuración',
			url: '/settings',
			matches: ['/work-templates', '/warehouses', '/breeds', '/farms'],
			sections: []
		}
	]
};

/** The modules with at least one allowed screen; `can` leaves out the closed tabs of each screen. */
export function toModules(navigation: FuseNavItemType[], can: (permission?: PermissionRequirement) => boolean): AppModule[] {
	return navigation
		.filter((item) => item.type === 'collapse' && item.hasPermission)
		.map((item) => ({
			id: item.id,
			title: item.title ?? '',
			icon: item.icon ?? 'heroicons-outline:folder',
			screens: (item.children ?? [])
				.filter((screen) => screen.hasPermission && Boolean(screen.url))
				.map((screen) => ({
					id: screen.id,
					title: screen.title ?? '',
					url: screen.url as string,
					matches: screen.matches ?? [],
					sections: (screen.sections ?? []).filter((section) => can(section.permission as PermissionRequirement))
				}))
		}))
		.filter((module) => module.screens.length > 0);
}

const isUnder = (pathname: string, path: string) => pathname === path || pathname.startsWith(`${path}/`);

/** The screen a path belongs to: the one with the longest matching path, so `/ximon/historial` is not XIMON. */
export function findActive(modules: AppModule[], pathname: string): { module: AppModule; screen: ModuleScreen } | null {
	let best: { module: AppModule; screen: ModuleScreen; length: number } | null = null;

	for (const module of modules) {
		for (const screen of module.screens) {
			for (const path of [screen.url, ...screen.matches]) {
				if (isUnder(pathname, path) && path.length > (best?.length ?? 0)) best = { module, screen, length: path.length };
			}
		}
	}

	return best && { module: best.module, screen: best.screen };
}

/** The tab on screen. Without a query that names one, it is the section whose link has none. */
export function findActiveSection(screen: ModuleScreen, pathname: string, search: string): FuseNavSectionType | undefined {
	const current = new URLSearchParams(search);
	const here = screen.sections.filter((section) => section.url.split('?')[0] === pathname);
	const byQuery = here.find((section) => {
		const wanted = [...new URLSearchParams(section.url.split('?')[1] ?? '')];

		return wanted.length > 0 && wanted.every(([key, value]) => current.get(key) === value);
	});

	return byQuery ?? here.find((section) => !section.url.includes('?'));
}
