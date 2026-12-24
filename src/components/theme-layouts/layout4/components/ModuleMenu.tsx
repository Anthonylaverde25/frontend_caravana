import { memo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import { useLocation } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import VirtualAssistantDrawer from '@/ui/assistant/VirtualAssistantDrawer';
import { XIMON_ROUTE } from '@/ui/ximon/ximonRoutes';
import { MENU_HEIGHT } from '../frameMeasures';
import useModules from '../hooks/useModules';
import useVisibleCount from '../hooks/useVisibleCount';
import FrameMenu from './FrameMenu';
import ModuleMenuItem from './ModuleMenuItem';
import { moduleMenuItemSx } from './moduleMenuItemSx';

const GAP = 4;

/** The screens of the module, on top of the sheet. The ones that do not fit go to «Más». */
function ModuleMenu() {
	const { activeModule, activeScreen } = useModules();
	const { pathname } = useLocation();
	const screens = activeModule?.screens ?? [];
	const { rowRef, measureRef, count } = useVisibleCount(screens.length, GAP, activeScreen?.id);
	const [moreAnchor, setMoreAnchor] = useState<HTMLElement | null>(null);
	const [isAsking, setIsAsking] = useState(false);
	const hidden = screens.slice(count);
	const isHiddenActive = hidden.some((screen) => screen.id === activeScreen?.id);

	return (
		<Box
			id="fuse-module-menu"
			sx={{
				display: 'flex',
				alignItems: 'center',
				gap: 1,
				height: MENU_HEIGHT,
				flexShrink: 0,
				pl: 1.5,
				pr: 1.5,
				borderBottom: 1,
				borderColor: 'divider',
				bgcolor: 'background.paper'
			}}
		>
			<Box
				component="nav"
				ref={rowRef}
				aria-label={activeModule ? `Pantallas de ${activeModule.title}` : 'Pantallas'}
				sx={{ position: 'relative', display: 'flex', flex: 1, minWidth: 0, gap: `${GAP}px`, overflow: 'hidden' }}
			>
				<Box
					ref={measureRef}
					aria-hidden
					sx={{ position: 'absolute', display: 'flex', gap: `${GAP}px`, visibility: 'hidden', pointerEvents: 'none' }}
				>
					{screens.map((screen) => (
						<Box key={screen.id} component="span" sx={moduleMenuItemSx(screen.id === activeScreen?.id)}>
							{screen.title}
							{screen.sections.length > 1 && <Box component="span" sx={{ width: 14 }} />}
						</Box>
					))}
				</Box>

				{screens.slice(0, count).map((screen) => (
					<ModuleMenuItem key={screen.id} screen={screen} active={screen.id === activeScreen?.id} />
				))}

				{hidden.length > 0 && (
					<>
						<ButtonBase
							id="module-menu-more"
							aria-haspopup="menu"
							aria-expanded={Boolean(moreAnchor)}
							onClick={(event) => setMoreAnchor(event.currentTarget)}
							sx={moduleMenuItemSx(isHiddenActive, Boolean(moreAnchor))}
						>
							Más
							<FuseSvgIcon size={14} sx={{ color: 'inherit' }}>
								lucide:chevron-down
							</FuseSvgIcon>
						</ButtonBase>
						<FrameMenu
							id="module-menu-more-list"
							labelledBy="module-menu-more"
							anchorEl={moreAnchor}
							onClose={() => setMoreAnchor(null)}
							options={hidden.map((screen) => ({
								id: screen.id,
								label: screen.title,
								to: screen.url,
								selected: screen.id === activeScreen?.id
							}))}
						/>
					</>
				)}
			</Box>

			{/* On XIMON's own screens the question is asked in the page. */}
			{!pathname.startsWith(XIMON_ROUTE) && (
				<Button
					variant="outlined"
					color="inherit"
					onClick={() => setIsAsking(true)}
					startIcon={<FuseSvgIcon size={16}>lucide:sparkles</FuseSvgIcon>}
					sx={{ flexShrink: 0, height: 32, minHeight: 32, px: 1.375, borderRadius: '6px', borderColor: 'text.disabled', fontSize: 'data', fontWeight: 500 }}
				>
					Preguntar a XIMON
				</Button>
			)}
			<VirtualAssistantDrawer open={isAsking} onClose={() => setIsAsking(false)} />
		</Box>
	);
}

export default memo(ModuleMenu);
