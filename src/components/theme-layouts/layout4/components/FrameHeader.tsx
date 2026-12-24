import { memo } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import { Link } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import LightDarkModeToggle from '@/components/LightDarkModeToggle';
import themeOptions from '@/configs/themeOptions';
import ToolbarTheme from '@/contexts/ToolbarTheme';
import NotificationsMenu from '../../components/header/NotificationsMenu';
import QuickActionsMenu from '../../components/header/QuickActionsMenu';
import { useNavbarContext } from '../../components/navbar/contexts/NavbarContext/useNavbarContext';
import TasksToolbarButton from '../../components/tasks/TasksToolbarButton';
import UserMenu from '../../components/UserMenu';
import { HEADER_HEIGHT, RAIL_WIDTH } from '../frameMeasures';
import useFrameColors from '../hooks/useFrameColors';
import FrameCompanyMenu from './FrameCompanyMenu';
import FrameModuleSelect from './FrameModuleSelect';
import FrameSearchTrigger from './FrameSearchTrigger';

const LOGO = 'url(/assets/images/logo/logo-dark.svg)';
const lightTheme = themeOptions.find(({ id }) => id === 'Default');
const darkTheme = themeOptions.find(({ id }) => id === 'Default Dark');

/** Company / module, the ⌘K search and what is always at hand: tasks, notices, light or dark, user. */
function FrameHeader({ compact }: { compact: boolean }) {
	const colors = useFrameColors();
	const { openMobileNavbar } = useNavbarContext();

	return (
		<ToolbarTheme>
			<Box
				component="header"
				id="fuse-toolbar"
				sx={{
					position: 'sticky',
					top: 0,
					zIndex: 20,
					display: 'flex',
					alignItems: 'center',
					gap: 0.5,
					flexShrink: 0,
					height: HEADER_HEIGHT,
					pr: 1.25,
					bgcolor: colors.background,
					color: colors.soft,
					// The buttons shared with the previous frame come with a box; here only the icon stays.
					'& .MuiIconButton-root': {
						width: 36,
						height: 36,
						p: 0,
						flexShrink: 0,
						border: 0,
						borderRadius: '8px',
						bgcolor: 'transparent',
						boxShadow: 'none',
						color: colors.soft,
						'&:hover': { bgcolor: colors.hover }
					},
					'& .MuiIconButton-root svg': { color: `${colors.soft} !important` }
				}}
			>
				{compact ? (
					<IconButton aria-label="Abrir el menú" onClick={openMobileNavbar} sx={{ ml: 0.75 }}>
						<FuseSvgIcon size={20}>lucide:menu</FuseSvgIcon>
					</IconButton>
				) : (
					<Box
						component={Link}
						to="/ximon"
						aria-label="RXNA, ir a Inicio"
						sx={{ display: 'flex', justifyContent: 'center', width: RAIL_WIDTH, flexShrink: 0 }}
					>
						<Box
							sx={{
								width: 36,
								height: 36,
								bgcolor: colors.ink,
								maskImage: LOGO,
								maskSize: 'contain',
								maskRepeat: 'no-repeat',
								maskPosition: 'center'
							}}
						/>
					</Box>
				)}

				<FrameCompanyMenu />
				{!compact && (
					<>
						<Box component="span" aria-hidden sx={{ fontSize: 'data' }}>
							/
						</Box>
						<FrameModuleSelect />
					</>
				)}

				<Box sx={{ flex: 1 }} />

				<QuickActionsMenu renderTrigger={(onClick) => <FrameSearchTrigger onClick={onClick} />} />
				<TasksToolbarButton />
				<NotificationsMenu />
				{!compact && <LightDarkModeToggle lightTheme={lightTheme} darkTheme={darkTheme} />}
				<UserMenu
					dense
					onlyAvatar
					popoverProps={{
						anchorOrigin: { vertical: 'bottom', horizontal: 'right' },
						transformOrigin: { vertical: 'top', horizontal: 'right' }
					}}
				/>
			</Box>
		</ToolbarTheme>
	);
}

export default memo(FrameHeader);
