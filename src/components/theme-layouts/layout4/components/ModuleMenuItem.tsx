import { useState } from 'react';
import ButtonBase from '@mui/material/ButtonBase';
import { Link, useLocation } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { findActiveSection, type ModuleScreen } from '../hooks/moduleNavigation';
import FrameMenu from './FrameMenu';
import { moduleMenuItemSx } from './moduleMenuItemSx';

/** A screen of the module. One with inner tabs opens their list, so each is reached in one step. */
export default function ModuleMenuItem({ screen, active }: { screen: ModuleScreen; active: boolean }) {
	const { pathname, search } = useLocation();
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

	if (screen.sections.length < 2) {
		return (
			<ButtonBase component={Link} to={screen.url} aria-current={active ? 'page' : undefined} sx={moduleMenuItemSx(active)}>
				{screen.title}
			</ButtonBase>
		);
	}

	const buttonId = `module-screen-${screen.id}`;
	const activeUrl = active ? findActiveSection(screen, pathname, search)?.url : undefined;

	return (
		<>
			<ButtonBase
				id={buttonId}
				aria-haspopup="menu"
				aria-expanded={Boolean(anchorEl)}
				aria-current={active ? 'page' : undefined}
				onClick={(event) => setAnchorEl(event.currentTarget)}
				sx={moduleMenuItemSx(active, Boolean(anchorEl))}
			>
				{screen.title}
				<FuseSvgIcon size={14} sx={{ color: 'inherit' }}>
					lucide:chevron-down
				</FuseSvgIcon>
			</ButtonBase>
			<FrameMenu
				id={`${buttonId}-menu`}
				labelledBy={buttonId}
				anchorEl={anchorEl}
				onClose={() => setAnchorEl(null)}
				options={screen.sections.map((section) => ({
					id: section.url,
					label: section.title,
					to: section.url,
					selected: section.url === activeUrl
				}))}
			/>
		</>
	);
}
