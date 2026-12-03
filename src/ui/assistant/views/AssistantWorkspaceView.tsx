import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import ViewLayout from 'src/components/ViewLayout';
import { useAssistantConversation } from '@/features/assistant/hooks/useAssistantConversation';
import { useAssistantConversations } from '@/features/assistant/hooks/useAssistantConversations';
import { useAssistantUrlSync } from '@/features/assistant/hooks/useAssistantUrlSync';
import type { ThreadState } from '@/features/assistant/conversationStore';
import AnswerCanvas from '../components/workspace/AnswerCanvas';
import CanvasEmptyState from '../components/workspace/CanvasEmptyState';
import CollapsedChatToolbar from '../components/workspace/CollapsedChatToolbar';
import ConversationHistoryPopover from '../components/workspace/ConversationHistoryPopover';
import ConversationTabsBar from '../components/workspace/ConversationTabsBar';
import WorkspaceChatSidebar from '../components/workspace/WorkspaceChatSidebar';
import { EntityDrawerProvider } from '../components/entity-drawer/EntityDrawerContext';
import AssistantSimulationMenu from '../simulation/AssistantSimulationMenu';
import type { AssistantSimulationPreset } from '../simulation/assistantSimulationPresets';
import SuggestedQueriesDialog from '../components/dialogs/SuggestedQueriesDialog';
import XimonFlowActions from '@/ui/ximon/components/XimonFlowActions';
import PrintableSheetsDialog from '@/ui/ximon/components/PrintableSheetsDialog';
import { usePrintableSheets } from '@/ui/ximon/hooks/usePrintableSheets';

const SIDEBAR_STORAGE_KEY = 'assistant:workspace:sidebarOpen';

function readSidebarPreference(): boolean {
	try {
		const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
		return saved !== null ? (JSON.parse(saved) as boolean) : true;
	} catch {
		return true;
	}
}

function saveSidebarPreference(open: boolean): void {
	try {
		localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(open));
	} catch {
		// storage error ignored
	}
}

/**
 * XIMON (/ximon): multi-conversation workspace with scrollable flow tabs, history popover, chat sidebar
 * and AnswerCanvas. Field sheets are loaded from the same bar and open in the sheet flow.
 */
function AssistantWorkspaceView() {
	const {
		conversations,
		openTabs,
		activeId,
		activeThread,
		listLoaded,
		inFlightCount,
		maxConcurrent,
		createDraftTab,
		selectTab,
		openConversation,
		closeTab,
		renameConversation,
		archiveConversation,
		deleteConversation
	} = useAssistantConversations();

	const {
		turns,
		pending,
		isArchived,
		loadingMessages,
		selectedAnswerId,
		draft,
		concurrencyLimitReached,
		ask,
		cancel,
		setDraft,
		select,
		simulate
	} = useAssistantConversation(activeId);

	useAssistantUrlSync({ listLoaded, activeThread, openConversation });

	const [suggestedDialogOpen, setSuggestedDialogOpen] = useState(false);
	const printables = usePrintableSheets();
	const [historyAnchorEl, setHistoryAnchorEl] = useState<HTMLElement | null>(null);
	const [sidebarOpen, setSidebarOpen] = useState<boolean>(readSidebarPreference);

	const openSidebarIfClosed = () => {
		if (!sidebarOpen) {
			setSidebarOpen(true);
			saveSidebarPreference(true);
		}
	};

	const toggleSidebar = () => {
		setSidebarOpen((prev) => {
			saveSidebarPreference(!prev);
			return !prev;
		});
	};

	const openTabsById = useMemo(
		() => Object.fromEntries(openTabs.map((tab) => [tab.id, tab])) as Record<string, ThreadState>,
		[openTabs]
	);
	const openTabIds = useMemo(() => openTabs.map((tab) => tab.id), [openTabs]);

	const selection = useMemo(() => {
		const index = turns.findIndex((turn) => turn.id === selectedAnswerId);
		const answer = index >= 0 ? turns[index] : undefined;

		if (!answer || answer.role !== 'assistant') return null;

		const question = turns
			.slice(0, index)
			.reverse()
			.find((turn) => turn.role === 'user');

		return { answer, question: question?.role === 'user' ? question.text : null };
	}, [turns, selectedAnswerId]);

	const promptsDisabled = pending || isArchived || concurrencyLimitReached;
	const simulationMenu = import.meta.env.DEV ? (
		<AssistantSimulationMenu onPick={(p) => simulate(p.question, p.response)} />
	) : null;

	return (
		<ViewLayout
			showHeader={false}
			scroll="content"
			className="flex h-full min-h-0 flex-1 flex-col p-0"
		>
			<ConversationTabsBar
				openTabs={openTabs}
				activeId={activeId}
				savedCount={conversations.length}
				inFlightCount={inFlightCount}
				maxConcurrent={maxConcurrent}
				historyAnchorEl={historyAnchorEl}
				onSelectTab={selectTab}
				onCloseTab={closeTab}
				onCreateDraft={createDraftTab}
				onRenameTab={renameConversation}
				onToggleHistory={(anchor) => setHistoryAnchorEl((prev) => (prev ? null : anchor))}
				extraActions={<XimonFlowActions onOpenPrintables={printables.open} />}
			/>

			<Box
				sx={{
					display: 'flex',
					flexDirection: { xs: 'column', md: 'row' },
					flex: 1,
					minHeight: 0,
					width: '100%',
					overflow: 'hidden',
					bgcolor: 'background.paper'
				}}
			>
				<WorkspaceChatSidebar
					open={sidebarOpen}
					turns={turns}
					pending={pending}
					archived={isArchived}
					loadingMessages={loadingMessages}
					selectedAnswerId={selectedAnswerId}
					draft={draft}
					concurrencyLimitReached={concurrencyLimitReached}
					maxConcurrent={maxConcurrent}
					simulationMenu={simulationMenu}
					onToggle={toggleSidebar}
					onNewConversation={createDraftTab}
					onOpenSuggested={() => setSuggestedDialogOpen(true)}
					onSelectAnswer={select}
					onDraftChange={setDraft}
					onSend={(text) => void ask(text)}
					onCancel={cancel}
				/>

				<Box
					sx={{
						flex: 1,
						minWidth: 0,
						bgcolor: 'background.default',
						height: '100%',
						minHeight: 0,
						overflow: 'hidden',
						position: 'relative'
					}}
				>
					{!sidebarOpen && (
						<CollapsedChatToolbar
							onExpand={toggleSidebar}
							onOpenSuggested={() => setSuggestedDialogOpen(true)}
							onNewConversation={createDraftTab}
							simulationMenu={simulationMenu}
						/>
					)}
					{selection ? (
						<AnswerCanvas
							key={selection.answer.id}
							question={selection.question}
							response={selection.answer.response}
							at={selection.answer.at}
						/>
					) : (
						<CanvasEmptyState
							disabled={promptsDisabled}
							onPick={(prompt) => void ask(prompt)}
							onOpenAll={() => setSuggestedDialogOpen(true)}
							onOpenPrintables={printables.open}
						/>
					)}
				</Box>
			</Box>

			<ConversationHistoryPopover
				anchorEl={historyAnchorEl}
				openTabIds={openTabIds}
				threadsById={openTabsById}
				onClose={() => setHistoryAnchorEl(null)}
				onOpenConversation={openConversation}
				onRename={renameConversation}
				onArchive={archiveConversation}
				onDelete={deleteConversation}
			/>

			<PrintableSheetsDialog
				open={printables.isOpen}
				onClose={printables.close}
			/>

			<SuggestedQueriesDialog
				open={suggestedDialogOpen}
				onClose={() => setSuggestedDialogOpen(false)}
				onPick={(prompt) => {
					openSidebarIfClosed();
					void ask(prompt);
				}}
				onSimulatePreset={
					import.meta.env.DEV
						? (preset: AssistantSimulationPreset) => {
								openSidebarIfClosed();
								simulate(preset.question, preset.response);
							}
						: undefined
				}
				disabled={promptsDisabled}
			/>
		</ViewLayout>
	);
}

/** Table cells of the answers open their record's detail in a drawer over the workspace. */
function AssistantWorkspaceRoute() {
	return (
		<EntityDrawerProvider>
			<AssistantWorkspaceView />
		</EntityDrawerProvider>
	);
}

export default AssistantWorkspaceRoute;
