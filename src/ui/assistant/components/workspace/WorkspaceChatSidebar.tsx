import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { ConversationTurn } from '@/core/assistant/domain/AssistantTypes';
import Composer from '../Composer';
import MessageList from '../MessageList';
import ChatSidebarHeader from './ChatSidebarHeader';

interface WorkspaceChatSidebarProps {
	threadId: string | null;
	open: boolean;
	turns: ConversationTurn[];
	pending: boolean;
	archived: boolean;
	loadingMessages: boolean;
	selectedAnswerId: string | null;
	draft: string;
	concurrencyLimitReached: boolean;
	maxConcurrent: number;
	simulationMenu?: ReactNode;
	onToggle: () => void;
	onNewConversation: () => void;
	onOpenSuggested: () => void;
	onSelectAnswer: (answerId: string) => void;
	onDraftChange: (value: string) => void;
	onSend: (text: string) => void;
	onCancel: () => void;
}

/** Collapsible 420px chat column for the /assistant workspace split view. */
export function WorkspaceChatSidebar({
	threadId,
	open,
	turns,
	pending,
	archived,
	loadingMessages,
	selectedAnswerId,
	draft,
	concurrencyLimitReached,
	maxConcurrent,
	simulationMenu,
	onToggle,
	onNewConversation,
	onOpenSuggested,
	onSelectAnswer,
	onDraftChange,
	onSend,
	onCancel
}: WorkspaceChatSidebarProps) {
	return (
		<Box
			sx={{
				width: open ? { xs: '100%', md: 420 } : 0,
				minWidth: open ? { xs: '100%', md: 420 } : 0,
				maxWidth: open ? { xs: '100%', md: 420 } : 0,
				flexShrink: 0,
				display: 'flex',
				flexDirection: 'column',
				borderStyle: 'solid',
				borderColor: 'divider',
				borderWidth: open ? { xs: '0 0 1px 0', md: '0 1px 0 0' } : 0,
				height: { xs: 520, md: '100%' },
				minHeight: 0,
				bgcolor: 'background.paper',
				overflow: 'hidden',
				transition: (theme) =>
					theme.transitions.create(['width', 'min-width', 'max-width', 'border-width'], {
						duration: theme.transitions.duration.shorter,
						easing: theme.transitions.easing.easeInOut
					})
			}}
		>
			<ChatSidebarHeader
				onToggle={onToggle}
				onReset={onNewConversation}
				canReset
				pending={false}
				onOpenSuggestedQueries={onOpenSuggested}
				simulationMenu={simulationMenu}
			/>
			<Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
				<MessageList
					turns={turns}
					pending={pending}
					disablePrompts={archived || concurrencyLimitReached}
					loadingMessages={loadingMessages}
					onPick={onSend}
					mode="workspace"
					selectedAnswerId={selectedAnswerId}
					onSelectAnswer={onSelectAnswer}
					onOpenAllPrompts={onOpenSuggested}
				/>
			</Box>
			<Composer
				threadId={threadId}
				value={draft}
				onChange={onDraftChange}
				pending={pending}
				archived={archived}
				concurrencyLimitReached={concurrencyLimitReached}
				maxConcurrent={maxConcurrent}
				onSend={onSend}
				onCancel={onCancel}
			/>
		</Box>
	);
}

export default WorkspaceChatSidebar;
