import Drawer from '@mui/material/Drawer';
import AssistantChat from './components/AssistantChat';

export interface VirtualAssistantDrawerProps {
	open: boolean;
	onClose: () => void;
}

/** The conversation over the screen, for narrow windows. Opening a record's screen closes it. */
export function VirtualAssistantDrawer({ open, onClose }: VirtualAssistantDrawerProps) {
	return (
		<Drawer
			anchor="right"
			open={open}
			onClose={onClose}
			PaperProps={{
				sx: {
					width: { xs: '100%', sm: 460 },
					display: 'flex',
					flexDirection: 'column',
					boxShadow: 8,
					bgcolor: 'background.paper'
				}
			}}
		>
			<AssistantChat
				onClose={onClose}
				onNavigate={onClose}
			/>
		</Drawer>
	);
}

export default VirtualAssistantDrawer;
