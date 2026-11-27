import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ThreadState } from '@/features/assistant/conversationStore';

interface AssistantDrawerHeaderProps {
	canReset: boolean;
	onReset: () => void;
	onClose: () => void;
	activeTitle?: string;
	activeId?: string | null;
	conversations?: ThreadState[];
	onSelectConversation?: (id: string) => void;
	/** Extra controls (the development simulation menu, suggested queries, expand). */
	extra?: ReactNode;
}

export function AssistantDrawerHeader({
	canReset,
	onReset,
	onClose,
	activeTitle = 'Nueva conversación',
	activeId = null,
	conversations = [],
	onSelectConversation,
	extra
}: AssistantDrawerHeaderProps) {
	const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

	return (
		<Box
			sx={{
				p: 2,
				px: 2.5,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				gap: 1,
				borderBottom: 1,
				borderColor: 'divider',
				bgcolor: 'background.default'
			}}
		>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, flex: 1 }}>
				<FuseSvgIcon
					size={24}
					sx={{ color: 'primary.main', flexShrink: 0 }}
				>
					lucide:bot
				</FuseSvgIcon>
				<Box sx={{ minWidth: 0, flex: 1 }}>
					<Typography sx={{ fontSize: '1.05rem', fontWeight: 600, lineHeight: 1.2, color: 'text.primary' }}>
						Asistente Virtual
					</Typography>
					{onSelectConversation ? (
						<ButtonBase
							onClick={(event) => setMenuAnchor(event.currentTarget)}
							sx={{
								mt: 0.25,
								px: 0.75,
								py: 0.15,
								ml: -0.75,
								borderRadius: '4px',
								display: 'inline-flex',
								alignItems: 'center',
								gap: 0.5,
								maxWidth: '100%',
								color: 'text.secondary',
								'&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
							}}
						>
							<Typography
								noWrap
								variant="caption"
								sx={{ fontWeight: 600, maxWidth: 185 }}
							>
								{activeTitle}
							</Typography>
							<FuseSvgIcon size={13}>heroicons-outline:chevron-down</FuseSvgIcon>
						</ButtonBase>
					) : (
						<Typography
							variant="caption"
							color="text.secondary"
						>
							XIMON Ganadero AI · Consulta y registra
						</Typography>
					)}
				</Box>
			</Box>

			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
				{extra}
				<Tooltip title="Nueva conversación">
					<span>
						<IconButton
							onClick={onReset}
							size="small"
							disabled={!canReset}
							sx={{ color: 'primary.main' }}
							aria-label="Nueva conversación"
						>
							<FuseSvgIcon size={20}>lucide:plus</FuseSvgIcon>
						</IconButton>
					</span>
				</Tooltip>
				<IconButton
					onClick={onClose}
					size="small"
					sx={{ color: 'primary.main' }}
					aria-label="Cerrar"
				>
					<FuseSvgIcon size={20}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>

			{onSelectConversation && (
				<Menu
					anchorEl={menuAnchor}
					open={Boolean(menuAnchor)}
					onClose={() => setMenuAnchor(null)}
					slotProps={{ paper: { sx: { width: 290, maxHeight: 360, borderRadius: '8px' } } }}
				>
					<MenuItem
						onClick={() => {
							setMenuAnchor(null);
							onReset();
						}}
						sx={{ color: 'primary.main', fontWeight: 600 }}
					>
						<ListItemIcon sx={{ minWidth: 28, color: 'primary.main' }}>
							<FuseSvgIcon size={16}>lucide:plus</FuseSvgIcon>
						</ListItemIcon>
						<ListItemText
							primary="Nueva conversación"
							primaryTypographyProps={{ fontSize: '0.82rem', fontWeight: 600 }}
						/>
					</MenuItem>

					{conversations.length > 0 && <Divider sx={{ my: 0.5 }} />}

					{conversations.map((conv) => {
						const isActive = conv.id === activeId;

						return (
							<MenuItem
								key={conv.id}
								selected={isActive}
								onClick={() => {
									setMenuAnchor(null);
									onSelectConversation(conv.id);
								}}
								sx={{ py: 0.75 }}
							>
								<ListItemIcon sx={{ minWidth: 24 }}>
									{conv.pending ? (
										<CircularProgress
											size={12}
											thickness={5}
											sx={{ color: '#16a34a' }}
										/>
									) : conv.unread ? (
										<Box
											sx={{
												width: 7,
												height: 7,
												borderRadius: '50%',
												bgcolor: '#16a34a'
											}}
										/>
									) : isActive ? (
										<FuseSvgIcon
											size={14}
											sx={{ color: '#16a34a' }}
										>
											heroicons-outline:check
										</FuseSvgIcon>
									) : (
										<FuseSvgIcon
											size={14}
											sx={{ color: 'text.disabled' }}
										>
											heroicons-outline:chat-bubble-left
										</FuseSvgIcon>
									)}
								</ListItemIcon>
								<ListItemText
									primary={conv.title}
									primaryTypographyProps={{
										noWrap: true,
										fontSize: '0.82rem',
										fontWeight: isActive ? 700 : 500
									}}
								/>
							</MenuItem>
						);
					})}
				</Menu>
			)}
		</Box>
	);
}

export default AssistantDrawerHeader;
