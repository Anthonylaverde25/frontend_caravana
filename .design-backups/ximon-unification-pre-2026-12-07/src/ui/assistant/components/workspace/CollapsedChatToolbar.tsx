import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';

interface CollapsedChatToolbarProps {
	onExpand: () => void;
	onOpenSuggested: () => void;
	onNewConversation: () => void;
	simulationMenu?: ReactNode;
}

/** Floating controls over the canvas when the left chat sidebar is collapsed. */
export function CollapsedChatToolbar({
	onExpand,
	onOpenSuggested,
	onNewConversation,
	simulationMenu
}: CollapsedChatToolbarProps) {
	return (
		<Box
			sx={{
				position: 'absolute',
				top: 12,
				left: 12,
				zIndex: 10,
				display: 'flex',
				alignItems: 'center',
				gap: 1,
				bgcolor: 'background.paper',
				px: 1,
				py: 0.5,
				borderRadius: '8px',
				border: 1,
				borderColor: 'divider',
				boxShadow: 1
			}}
		>
			<Tooltip title="Expandir panel de conversación">
				<IconButton
					size="small"
					onClick={onExpand}
					className="border-divider h-7 w-7 border"
					sx={{ borderRadius: '6px' }}
					aria-label="Expandir chat"
				>
					<FuseSvgIcon size={16}>lucide:panel-left-open</FuseSvgIcon>
				</IconButton>
			</Tooltip>
			<Typography
				sx={{
					fontSize: '0.85rem',
					fontWeight: 700,
					color: 'text.primary',
					pr: 0.5
				}}
			>
				Análisis XIMON
			</Typography>
			{simulationMenu}
			<Tooltip title="Consultas sugeridas de negocio">
				<IconButton
					size="small"
					onClick={onOpenSuggested}
					className="border-divider h-7 w-7 border"
					sx={{ borderRadius: '6px', color: 'primary.main' }}
					aria-label="Consultas sugeridas"
				>
					<FuseSvgIcon size={16}>lucide:sparkles</FuseSvgIcon>
				</IconButton>
			</Tooltip>
			<Tooltip title="Nueva conversación">
				<IconButton
					size="small"
					onClick={onNewConversation}
					className="border-divider h-7 w-7 border"
					sx={{ borderRadius: '6px' }}
					aria-label="Nueva conversación"
				>
					<FuseSvgIcon size={14}>lucide:plus</FuseSvgIcon>
				</IconButton>
			</Tooltip>
		</Box>
	);
}

export default CollapsedChatToolbar;
