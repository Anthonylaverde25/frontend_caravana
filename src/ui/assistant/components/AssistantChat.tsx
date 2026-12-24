import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useNavigate } from 'react-router';
import { useAssistantConversation } from '@/features/assistant/hooks/useAssistantConversation';
import { useAssistantConversations } from '@/features/assistant/hooks/useAssistantConversations';
import type { ThreadState } from '@/features/assistant/conversationStore';
import AssistantDrawerHeader from './AssistantDrawerHeader';
import { EntityDrawerProvider } from './entity-drawer/EntityDrawerContext';
import Composer from './Composer';
import MessageList from './MessageList';
import AssistantSimulationMenu from '../simulation/AssistantSimulationMenu';
import SuggestedQueriesDialog from './dialogs/SuggestedQueriesDialog';
import { XIMON_ROUTE } from '@/ui/ximon/ximonRoutes';

const ASSISTANT_WORKSPACE_ROUTE = XIMON_ROUTE;
const MAX_DRAWER_SWITCHER_ITEMS = 12;

interface AssistantChatProps {
	onClose: () => void;
	/** Runs after opening a record's screen from an answer; a panel that covers the app closes itself. */
	onNavigate?: () => void;
	/** The question box takes the focus when the chat opens or changes conversation. */
	autoFocus?: boolean;
}

/**
 * The conversation with XIMON, without its container: the drawer and the docked panel show it.
 * Supports switching between open/recent conversations, per-thread drafts, and cancelling without
 * blocking other concurrent threads.
 */
export function AssistantChat({ onClose, onNavigate, autoFocus = false }: AssistantChatProps) {
	const { conversations, openTabs, activeId, maxConcurrent, createDraftTab, selectTab } = useAssistantConversations();

	const {
		thread,
		turns,
		pending,
		isArchived,
		loadingMessages,
		draft,
		concurrencyLimitReached,
		ask,
		cancel,
		setDraft,
		select,
		simulate
	} = useAssistantConversation(activeId);

	const [suggestedDialogOpen, setSuggestedDialogOpen] = useState(false);
	const navigate = useNavigate();

	const switcherItems = useMemo<ThreadState[]>(() => {
		const seen = new Set<string>();
		const merged: ThreadState[] = [];

		[...openTabs, ...conversations].forEach((item) => {
			if (!seen.has(item.id) && merged.length < MAX_DRAWER_SWITCHER_ITEMS) {
				seen.add(item.id);
				merged.push(item);
			}
		});

		return merged;
	}, [openTabs, conversations]);

	const openWorkspace = (answerId?: string) => {
		if (answerId) select(answerId);

		const targetUrl = thread?.persisted
			? `${ASSISTANT_WORKSPACE_ROUTE}?c=${encodeURIComponent(thread.id)}`
			: ASSISTANT_WORKSPACE_ROUTE;

		navigate(targetUrl);
		onClose();
	};

	const promptsDisabled = pending || isArchived || concurrencyLimitReached;

	return (
		<EntityDrawerProvider onNavigate={onNavigate}>
			<AssistantDrawerHeader
				canReset
				onReset={createDraftTab}
				onClose={onClose}
				activeTitle={thread?.title ?? 'Nueva conversación'}
				activeId={activeId}
				conversations={switcherItems}
				onSelectConversation={selectTab}
				extra={
					<>
						{import.meta.env.DEV && (
							<AssistantSimulationMenu onPick={(p) => simulate(p.question, p.response)} />
						)}
						<Tooltip title="Consultas sugeridas de negocio">
							<IconButton
								size="small"
								onClick={() => setSuggestedDialogOpen(true)}
								sx={{ color: 'primary.main' }}
								aria-label="Consultas sugeridas"
							>
								<FuseSvgIcon size={20}>lucide:sparkles</FuseSvgIcon>
							</IconButton>
						</Tooltip>
						<Tooltip title="Abrir vista completa">
							<IconButton
								size="small"
								onClick={() => openWorkspace()}
								sx={{ color: 'primary.main' }}
								aria-label="Abrir vista completa"
							>
								<FuseSvgIcon size={20}>heroicons-outline:arrows-pointing-out</FuseSvgIcon>
							</IconButton>
						</Tooltip>
					</>
				}
			/>
			<Box sx={{ flex: 1, minHeight: 0 }}>
				<MessageList
					turns={turns}
					pending={pending}
					disablePrompts={isArchived || concurrencyLimitReached}
					loadingMessages={loadingMessages}
					onPick={(prompt) => void ask(prompt)}
					onNavigate={onNavigate}
					onExpandAnswer={openWorkspace}
					onOpenAllPrompts={() => setSuggestedDialogOpen(true)}
				/>
			</Box>
			<Composer
				autoFocus={autoFocus}
				threadId={activeId}
				value={draft}
				onChange={setDraft}
				pending={pending}
				archived={isArchived}
				concurrencyLimitReached={concurrencyLimitReached}
				maxConcurrent={maxConcurrent}
				onSend={(text) => void ask(text)}
				onCancel={cancel}
			/>

			<SuggestedQueriesDialog
				open={suggestedDialogOpen}
				onClose={() => setSuggestedDialogOpen(false)}
				onPick={(prompt) => void ask(prompt)}
				onSimulatePreset={import.meta.env.DEV ? (p) => simulate(p.question, p.response) : undefined}
				disabled={promptsDisabled}
			/>
		</EntityDrawerProvider>
	);
}

export default AssistantChat;
