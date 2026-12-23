import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useNavigate } from 'react-router';
import { useAssistantConversation } from '@/features/assistant/hooks/useAssistantConversation';
import { useAssistantConversations } from '@/features/assistant/hooks/useAssistantConversations';
import type { ThreadState } from '@/features/assistant/conversationStore';
import AssistantDrawerHeader from './components/AssistantDrawerHeader';
import { EntityDrawerProvider } from './components/entity-drawer/EntityDrawerContext';
import Composer from './components/Composer';
import MessageList from './components/MessageList';
import AssistantSimulationMenu from './simulation/AssistantSimulationMenu';
import SuggestedQueriesDialog from './components/dialogs/SuggestedQueriesDialog';
import { XIMON_ROUTE } from '@/ui/ximon/ximonRoutes';

const ASSISTANT_WORKSPACE_ROUTE = XIMON_ROUTE;
const MAX_DRAWER_SWITCHER_ITEMS = 12;

export interface VirtualAssistantDrawerProps {
	open: boolean;
	onClose: () => void;
}

/**
 * The Virtual Assistant drawer: a thin orchestrator over the active conversation thread.
 * Supports switching between open/recent conversations, per-thread drafts, and cancelling without
 * blocking other concurrent threads.
 */
export function VirtualAssistantDrawer({ open, onClose }: VirtualAssistantDrawerProps) {
	const { conversations, openTabs, activeId, maxConcurrent, createDraftTab, selectTab } = useAssistantConversations({
		enabled: open
	});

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
	} = useAssistantConversation(activeId, { enabled: open });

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
		// Opening a record's screen from its drawer also closes the assistant.
		<EntityDrawerProvider onNavigate={onClose}>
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
						onNavigate={onClose}
						onExpandAnswer={openWorkspace}
						onOpenAllPrompts={() => setSuggestedDialogOpen(true)}
					/>
				</Box>
				<Composer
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
			</Drawer>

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

export default VirtualAssistantDrawer;
