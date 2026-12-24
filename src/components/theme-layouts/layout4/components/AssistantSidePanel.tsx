import { memo } from 'react';
import Box from '@mui/material/Box';
import { useLocation } from 'react-router';
import useThemeMediaQuery from '@fuse/hooks/useThemeMediaQuery';
import { useAssistantPanel } from '@/ui/assistant/AssistantPanelContext';
import AssistantChat from '@/ui/assistant/components/AssistantChat';
import VirtualAssistantDrawer from '@/ui/assistant/VirtualAssistantDrawer';
import { XIMON_ROUTE } from '@/ui/ximon/ximonRoutes';
import { ASK_XIMON_BUTTON_ID, ASSISTANT_PANEL_ID, ASSISTANT_PANEL_WIDTH } from '../frameMeasures';

/**
 * XIMON beside the sheet, which makes room for it. Under `lg` both do not fit and it covers the
 * screen. On XIMON's own screens the conversation is already the page.
 */
function AssistantSidePanel() {
	const panel = useAssistantPanel();
	const { pathname } = useLocation();
	const isDocked = useThemeMediaQuery((theme) => theme.breakpoints.up('lg'));

	if (!panel) return null;

	const isOpen = panel.isOpen && !pathname.startsWith(XIMON_ROUTE);

	if (!isDocked) return <VirtualAssistantDrawer open={isOpen} onClose={panel.close} />;

	if (!isOpen) return null;

	const close = () => {
		panel.close();
		document.getElementById(ASK_XIMON_BUTTON_ID)?.focus();
	};

	return (
		<Box
			component="aside"
			id={ASSISTANT_PANEL_ID}
			aria-label="Conversación con XIMON"
			sx={{
				display: 'flex',
				flexDirection: 'column',
				flexShrink: 0,
				width: ASSISTANT_PANEL_WIDTH,
				minHeight: 0,
				borderLeft: 1,
				borderColor: 'divider',
				bgcolor: 'background.paper'
			}}
		>
			<AssistantChat autoFocus onClose={close} />
		</Box>
	);
}

export default memo(AssistantSidePanel);
