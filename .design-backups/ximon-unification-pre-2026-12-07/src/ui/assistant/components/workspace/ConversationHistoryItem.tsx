import { useState, type KeyboardEvent } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { AssistantConversationSummary } from '@/core/assistant/domain/AssistantTypes';

interface ConversationHistoryItemProps {
	item: AssistantConversationSummary;
	isOpen: boolean;
	isPending: boolean;
	archivedView: boolean;
	busy: boolean;
	onOpen: (id: string) => void;
	onRename: (id: string, title: string) => Promise<void>;
	onArchiveToggle: (id: string, archived: boolean) => Promise<void>;
	onDelete: (id: string) => Promise<void>;
}

function formatDate(iso: string | null): string {
	if (!iso) return 'Sin mensajes';

	const date = new Date(iso);
	return Number.isNaN(date.getTime())
		? ''
		: date.toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

const rowSx = {
	px: 2,
	py: 1.25,
	borderBottom: 1,
	borderColor: 'divider',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'space-between',
	gap: 1
} as const;

/** Single row inside ConversationHistoryPopover with inline rename and delete confirmation. */
export function ConversationHistoryItem({
	item,
	isOpen,
	isPending,
	archivedView,
	busy,
	onOpen,
	onRename,
	onArchiveToggle,
	onDelete
}: ConversationHistoryItemProps) {
	const [renaming, setRenaming] = useState(false);
	const [titleDraft, setTitleDraft] = useState(item.title);
	const [confirmDelete, setConfirmDelete] = useState(false);

	const submitRename = async () => {
		const trimmed = titleDraft.trim();

		if (!trimmed || trimmed === item.title) {
			setRenaming(false);
			return;
		}

		await onRename(item.id, trimmed);
		setRenaming(false);
	};

	const handleRenameKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key === 'Enter') {
			event.preventDefault();
			void submitRename();
		} else if (event.key === 'Escape') {
			event.preventDefault();
			setTitleDraft(item.title);
			setRenaming(false);
		}
	};

	if (confirmDelete) {
		return (
			<Box sx={{ ...rowSx, bgcolor: 'rgba(239, 68, 68, 0.06)' }}>
				<Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: 'error.main' }}>
					¿Eliminar esta conversación?
				</Typography>
				<Box sx={{ display: 'flex', gap: 0.5 }}>
					<Button
						size="small"
						variant="text"
						disabled={busy}
						onClick={() => setConfirmDelete(false)}
						sx={{ textTransform: 'none', fontSize: '0.74rem', minWidth: 'auto', px: 1 }}
					>
						Cancelar
					</Button>
					<Button
						size="small"
						variant="contained"
						color="error"
						disabled={busy}
						onClick={() => void onDelete(item.id)}
						sx={{ textTransform: 'none', fontSize: '0.74rem', boxShadow: 'none', px: 1.25 }}
					>
						Eliminar
					</Button>
				</Box>
			</Box>
		);
	}

	if (renaming) {
		return (
			<Box sx={{ ...rowSx, py: 1, gap: 0.75 }}>
				<TextField
					autoFocus
					size="small"
					variant="filled"
					hiddenLabel
					fullWidth
					value={titleDraft}
					onChange={(event) => setTitleDraft(event.target.value.slice(0, 120))}
					onKeyDown={handleRenameKeyDown}
					sx={{
						'& .MuiFilledInput-root': { bgcolor: 'action.hover', borderRadius: '6px', fontSize: '0.82rem' }
					}}
				/>
				<IconButton
					size="small"
					color="primary"
					disabled={busy || !titleDraft.trim()}
					onClick={() => void submitRename()}
					aria-label="Guardar nombre"
				>
					<FuseSvgIcon size={16}>heroicons-outline:check</FuseSvgIcon>
				</IconButton>
				<IconButton
					size="small"
					disabled={busy}
					onClick={() => {
						setTitleDraft(item.title);
						setRenaming(false);
					}}
					aria-label="Cancelar"
				>
					<FuseSvgIcon size={16}>heroicons-outline:x-mark</FuseSvgIcon>
				</IconButton>
			</Box>
		);
	}

	return (
		<Box
			onClick={() => onOpen(item.id)}
			sx={{ ...rowSx, cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
		>
			<Box sx={{ minWidth: 0, flex: 1 }}>
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
					<Typography
						noWrap
						sx={{ fontSize: '0.84rem', fontWeight: 600, color: 'text.primary' }}
					>
						{item.title}
					</Typography>
					{isOpen && (
						<Chip
							size="small"
							label={isPending ? 'En curso' : 'Abierta'}
							sx={{
								height: 18,
								fontSize: '0.64rem',
								fontWeight: 700,
								bgcolor: isPending ? 'rgba(22, 163, 74, 0.14)' : 'action.selected',
								color: isPending ? '#16a34a' : 'text.secondary'
							}}
						/>
					)}
				</Box>
				<Typography sx={{ fontSize: '0.7rem', color: 'text.secondary', mt: 0.25 }}>
					{formatDate(item.last_message_at ?? item.created_at)}
				</Typography>
			</Box>

			<Box
				sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}
				onClick={(event) => event.stopPropagation()}
			>
				<Tooltip title="Renombrar">
					<IconButton
						size="small"
						disabled={busy}
						onClick={() => {
							setTitleDraft(item.title);
							setRenaming(true);
						}}
						aria-label="Renombrar conversación"
					>
						<FuseSvgIcon size={15}>heroicons-outline:pencil</FuseSvgIcon>
					</IconButton>
				</Tooltip>
				<Tooltip title={archivedView ? 'Restaurar' : 'Archivar'}>
					<IconButton
						size="small"
						disabled={busy}
						onClick={() => void onArchiveToggle(item.id, !archivedView)}
						aria-label={archivedView ? 'Restaurar conversación' : 'Archivar conversación'}
					>
						<FuseSvgIcon size={15}>
							{archivedView
								? 'heroicons-outline:archive-box-arrow-down'
								: 'heroicons-outline:archive-box'}
						</FuseSvgIcon>
					</IconButton>
				</Tooltip>
				<Tooltip title="Eliminar">
					<IconButton
						size="small"
						disabled={busy}
						onClick={() => setConfirmDelete(true)}
						sx={{ '&:hover': { color: 'error.main' } }}
						aria-label="Eliminar conversación"
					>
						<FuseSvgIcon size={15}>heroicons-outline:trash</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			</Box>
		</Box>
	);
}

export default ConversationHistoryItem;
