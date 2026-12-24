import { SxProps } from '@mui/system';
import { FuseNavBadgeType } from './FuseNavBadgeType';

/** An inner tab of a screen, reachable straight from the module menu. */
export type FuseNavSectionType = {
	title: string;
	/** Path, with the query that opens the tab when there is one. */
	url: string;
	permission?: string | readonly string[];
};

/**
 * FuseNavItemType
 * A type for Fuse navigation item and its properties.
 */
export type FuseNavItemType = {
	id: string;
	title?: string;
	translate?: string;
	auth?: string[] | string;
	/** Permission code(s) of the active company that open the entry (any of them). */
	permission?: string | readonly string[];
	subtitle?: string;
	icon?: string;
	iconClass?: string;
	url?: string;
	target?: string;
	type?: string;
	sx?: SxProps;
	disabled?: boolean;
	active?: boolean;
	exact?: boolean;
	end?: boolean;
	badge?: FuseNavBadgeType;
	children?: FuseNavItemType[];
	hasPermission?: boolean;
	/** Other paths that belong to this screen (its forms, its records), so the menu keeps it marked. */
	matches?: readonly string[];
	/** The inner tabs of the screen. */
	sections?: readonly FuseNavSectionType[];
	/** Extra words the ⌘K search finds it by. */
	keywords?: string;
};

export type FuseFlatNavItemType = Omit<FuseNavItemType, 'children' | 'sx'> & { children?: string[]; order: string };
