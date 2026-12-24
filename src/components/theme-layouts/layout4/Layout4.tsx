import { lazy, memo, type ReactNode, Suspense, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import { Outlet, useLocation } from 'react-router';
import useFuseLayoutSettings from '@fuse/core/FuseLayout/useFuseLayoutSettings';
import FuseSuspense from '@fuse/core/FuseSuspense';
import useThemeMediaQuery from '@fuse/hooks/useThemeMediaQuery';
import { AssistantPanelProvider } from '@/ui/assistant/AssistantPanelContext';
import AssistantSidePanel from './components/AssistantSidePanel';
import FrameHeader from './components/FrameHeader';
import MobileModuleDrawer from './components/MobileModuleDrawer';
import ModuleMenu from './components/ModuleMenu';
import ModuleRail from './components/ModuleRail';
import { PAGE_HEIGHT, SHEET_BOTTOM_GAP, SHEET_EDGES } from './frameMeasures';
import useFrameColors from './hooks/useFrameColors';
import type { Layout4ConfigDefaultsType } from './Layout4Config';

const QuickPanel = lazy(() => import('../components/quickPanel/QuickPanel'));

/**
 * The frame of the app. From `md` the window does not scroll: the sheet does, under its menu, with
 * the rail and the header still. Below, the page scrolls as a whole and the menu is a drawer.
 */
function Layout4({ children }: { children?: ReactNode }) {
	const config = useFuseLayoutSettings().config as Layout4ConfigDefaultsType;
	const colors = useFrameColors();
	const isCompact = useThemeMediaQuery((theme) => theme.breakpoints.down('md'));
	const { pathname } = useLocation();
	const sheetRef = useRef<HTMLDivElement>(null);
	const hasNavigation = config.navbar.display;
	const hasRail = hasNavigation && !isCompact;

	useEffect(() => {
		sheetRef.current?.scrollTo(0, 0);
	}, [pathname]);

	return (
		<AssistantPanelProvider>
			<Box
				id="fuse-layout"
				sx={{
					display: 'flex',
					flexDirection: 'column',
					flex: '1 1 auto',
					width: '100%',
					minWidth: 0,
					bgcolor: colors.background,
					...(isCompact ? { minHeight: '100svh' } : { height: '100dvh', overflow: 'hidden' }),
					...(config.mode === 'container' && {
						'& .container': { maxWidth: config.containerWidth, width: '100%', mx: 'auto' }
					})
				}}
			>
				{config.toolbar.display && <FrameHeader compact={isCompact} />}
				{hasNavigation && isCompact && <MobileModuleDrawer />}

				<Box
					id="fuse-frame-body"
					sx={{
						display: 'flex',
						flex: 1,
						minWidth: 0,
						...(!isCompact && { minHeight: 0, pr: 1, pb: `${SHEET_BOTTOM_GAP}px`, pl: hasRail ? 0 : 1 })
					}}
				>
					{hasRail && <ModuleRail />}
					<Box
						component="main"
						id="fuse-main"
						sx={{
							display: 'flex',
							flexDirection: 'column',
							flex: 1,
							minWidth: 0,
							bgcolor: 'background.paper',
							...(!isCompact && { border: 1, borderColor: 'divider', borderRadius: '12px', overflow: 'hidden' })
						}}
					>
						{hasRail && <ModuleMenu />}
						<Box
							id="fuse-sheet-row"
							sx={{ display: 'flex', flex: '1 1 auto', minWidth: 0, ...(!isCompact && { minHeight: 0 }), ...(hasRail && SHEET_EDGES) }}
						>
							<Box
								ref={sheetRef}
								id="fuse-sheet"
								sx={{
									position: 'relative',
									display: 'flex',
									flexDirection: 'column',
									flex: '1 1 0',
									minWidth: 0,
									// A long screen scrolls in the sheet, with its title, instead of being squeezed into it.
									'& > *, & > .FusePageSimple-root': { flexShrink: 0 },
									...(!isCompact && { minHeight: 0, overflowY: 'auto', '--page-height': PAGE_HEIGHT })
								}}
							>
								<FuseSuspense>
									<Outlet />
								</FuseSuspense>
								{children}
							</Box>
							{hasNavigation && <AssistantSidePanel />}
						</Box>
					</Box>
				</Box>

				{config.rightSidePanel.display && (
					<Suspense>
						<QuickPanel />
					</Suspense>
				)}
			</Box>
		</AssistantPanelProvider>
	);
}

export default memo(Layout4);
