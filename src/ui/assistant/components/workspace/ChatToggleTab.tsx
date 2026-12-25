import Button from '@mui/material/Button';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface ChatToggleTabProps {
	onExpand: () => void;
}

/** With the chat column collapsed, the way back sits to the left of the first tab. */
export function ChatToggleTab({ onExpand }: ChatToggleTabProps) {
	return (
		<Button
			size="small"
			variant="text"
			onClick={onExpand}
			aria-label="Abrir chat"
			title="Abrir chat"
			startIcon={<FuseSvgIcon size={16}>lucide:panel-left-open</FuseSvgIcon>}
			sx={{
				alignSelf: 'center',
				height: 30,
				px: 1.25,
				minWidth: 0,
				flexShrink: 0,
				borderRadius: '6px',
				textTransform: 'none',
				fontSize: 'support',
				fontWeight: 600,
				color: 'primary.main',
				'& .MuiButton-startIcon': { mr: 0.5 },
				'&:hover': { bgcolor: 'action.hover' }
			}}
		>
			Chat
		</Button>
	);
}

export default ChatToggleTab;
