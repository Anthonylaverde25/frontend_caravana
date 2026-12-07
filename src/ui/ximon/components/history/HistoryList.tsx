import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import type { AssistantConversationSummary } from '@/core/assistant/domain/AssistantTypes';
import type { ThreadState } from '@/features/assistant/conversationStore';
import ConversationHistoryItem from '@/ui/assistant/components/workspace/ConversationHistoryItem';
import type { HistoryFilter } from '../../hooks/useConversationHistory';

interface HistoryListProps {
	items: AssistantConversationSummary[];
	loading: boolean;
	error: string | null;
	busyId: string | null;
	filter: HistoryFilter;
	searching: boolean;
	openTabIds: string[];
	threadsById: Record<string, ThreadState>;
	onOpen: (id: string) => void;
	onRename: (id: string, title: string) => Promise<void>;
	onArchiveToggle: (id: string, archived: boolean) => Promise<void>;
	onDelete: (id: string) => Promise<void>;
}

/** The saved conversations, one row each, with the loading, error and empty states. */
export function HistoryList({
	items,
	loading,
	error,
	busyId,
	filter,
	searching,
	openTabIds,
	threadsById,
	onOpen,
	onRename,
	onArchiveToggle,
	onDelete
}: HistoryListProps) {
	return (
		<Paper
			elevation={0}
			sx={{
				border: 1,
				borderColor: 'divider',
				borderRadius: '8px',
				overflow: 'hidden',
				'& > :last-child': { borderBottom: 0 }
			}}
		>
			{error && (
				<Alert
					severity="error"
					sx={{ m: 1.5, fontSize: '0.8rem', py: 0.5 }}
				>
					{error}
				</Alert>
			)}

			{loading ? (
				<Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
					<CircularProgress size={24} />
				</Box>
			) : items.length === 0 ? (
				<Box sx={{ py: 6, px: 3, textAlign: 'center' }}>
					<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
						{searching
							? 'No encontramos conversaciones con ese filtro.'
							: filter === 'archived'
								? 'No tenés conversaciones archivadas.'
								: 'Todavía no hay conversaciones guardadas.'}
					</Typography>
				</Box>
			) : (
				items.map((item) => (
					<ConversationHistoryItem
						key={item.id}
						item={item}
						isOpen={openTabIds.includes(item.id)}
						isPending={Boolean(threadsById[item.id]?.pending)}
						archivedView={filter === 'archived'}
						busy={busyId === item.id}
						onOpen={onOpen}
						onRename={onRename}
						onArchiveToggle={onArchiveToggle}
						onDelete={onDelete}
					/>
				))
			)}
		</Paper>
	);
}

export default HistoryList;
