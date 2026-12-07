import { useState, type KeyboardEvent } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ThreadState } from '@/features/assistant/conversationStore';

interface ConversationTabItemProps {
	tab: ThreadState;
	isActive: boolean;
	onSelect: (id: string) => void;
	onClose: (id: string) => void;
	onRename: (id: string, title: string) => Promise<void>;
}

/** Single conversation tab matching BoardTabs.tsx (#16a34a active underline indicator). */
export function ConversationTabItem({ tab, isActive, onSelect, onClose, onRename }: ConversationTabItemProps) {
	const [editing, setEditing] = useState(false);
	const [editingTitle, setEditingTitle] = useState(tab.title);

	const startRename = () => {
		if (!tab.persisted) return;

		setEditingTitle(tab.title);
		setEditing(true);
	};

	const commitRename = () => {
		const nextTitle = editingTitle.trim();
		setEditing(false);

		if (nextTitle && nextTitle !== tab.title) {
			void onRename(tab.id, nextTitle);
		}
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === 'Enter') {
			event.preventDefault();
			commitRename();
		} else if (event.key === 'Escape') {
			event.preventDefault();
			setEditing(false);
		}
	};

	return (
		<Box
			role="tab"
			aria-selected={isActive}
			onClick={() => !editing && onSelect(tab.id)}
			onDoubleClick={startRename}
			sx={{
				display: 'inline-flex',
				alignItems: 'center',
				gap: 0.75,
				px: 1.5,
				minHeight: 44,
				maxWidth: 220,
				flexShrink: 0,
				cursor: 'pointer',
				borderBottom: '3px solid',
				borderBottomColor: isActive ? '#16a34a' : 'transparent',
				color: isActive ? 'text.primary' : 'text.secondary',
				bgcolor: isActive ? 'action.hover' : 'transparent',
				transition: 'background-color 0.15s ease, color 0.15s ease',
				'&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
			}}
		>
			{tab.pending && (
				<CircularProgress
					size={12}
					thickness={5}
					sx={{ color: '#16a34a', flexShrink: 0 }}
				/>
			)}

			{!tab.pending && tab.unread && (
				<Box
					sx={{
						width: 7,
						height: 7,
						borderRadius: '50%',
						bgcolor: '#16a34a',
						flexShrink: 0
					}}
				/>
			)}

			{editing ? (
				<InputBase
					autoFocus
					value={editingTitle}
					onChange={(event) => setEditingTitle(event.target.value.slice(0, 120))}
					onBlur={commitRename}
					onKeyDown={handleKeyDown}
					onClick={(event) => event.stopPropagation()}
					sx={{
						fontSize: '0.82rem',
						fontWeight: 600,
						width: 140,
						px: 0.5,
						bgcolor: 'background.default',
						borderRadius: '4px',
						border: 1,
						borderColor: 'primary.main'
					}}
				/>
			) : (
				<Tooltip
					title={tab.persisted ? `${tab.title} (doble clic para renombrar)` : tab.title}
					enterDelay={500}
				>
					<Typography
						noWrap
						sx={{
							fontSize: '0.82rem',
							fontWeight: isActive ? 700 : 500,
							maxWidth: 150,
							userSelect: 'none'
						}}
					>
						{tab.title}
					</Typography>
				</Tooltip>
			)}

			<IconButton
				size="small"
				aria-label={`Cerrar ${tab.title}`}
				onClick={(event) => {
					event.stopPropagation();
					onClose(tab.id);
				}}
				sx={{
					p: 0.25,
					ml: 0.25,
					color: 'text.secondary',
					'&:hover': { color: 'text.primary', bgcolor: 'action.selected' }
				}}
			>
				<FuseSvgIcon size={13}>heroicons-outline:x-mark</FuseSvgIcon>
			</IconButton>
		</Box>
	);
}

export default ConversationTabItem;
