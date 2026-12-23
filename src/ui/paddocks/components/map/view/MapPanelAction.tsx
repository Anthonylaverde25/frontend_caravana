import { Button, IconButton, Tooltip } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface MapPanelActionProps {
	/** What it does, in full: the tooltip and the name read aloud. */
	label: string;
	/** One word on sight; without it, the action is only its icon. */
	text?: string;
	icon?: string;
	disabled?: boolean;
	onClick: () => void;
}

/** Quiet action at the end of a line of the panel; its margin aligns the drawing, not the touch area. */
export default function MapPanelAction({
	label,
	text,
	icon = 'heroicons-outline:pencil',
	disabled = false,
	onClick
}: MapPanelActionProps) {
	return (
		// A disabled button gives no events: no tooltip then.
		<Tooltip title={disabled ? '' : label}>
			{text ? (
				<Button
					aria-label={label}
					disabled={disabled}
					onClick={onClick}
					sx={{ minWidth: 0, minHeight: 44, px: 1.5, mr: -1.5, fontWeight: 500, textTransform: 'none' }}
				>
					{text}
				</Button>
			) : (
				<IconButton
					aria-label={label}
					disabled={disabled}
					onClick={onClick}
					sx={{ width: 44, height: 44, mr: -1.5, color: 'text.secondary' }}
				>
					<FuseSvgIcon size={18}>{icon}</FuseSvgIcon>
				</IconButton>
			)}
		</Tooltip>
	);
}
