import { useCallback, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import ViewLayout from 'src/components/ViewLayout';
import { useAssistantConversation } from '@/features/assistant/hooks/useAssistantConversation';
import { useAssistantConversations } from '@/features/assistant/hooks/useAssistantConversations';
import { useAssistantUrlSync } from '@/features/assistant/hooks/useAssistantUrlSync';
import HomeViewHeader from '@/ui/home/components/HomeViewHeader';
import XimonFlowActions from '@/ui/ximon/components/XimonFlowActions';
import { useIncomingPrompt } from '@/ui/ximon/hooks/useIncomingPrompt';
import AnswerCanvas from '../components/workspace/AnswerCanvas';
import CanvasEmptyState from '../components/workspace/CanvasEmptyState';
import ChatToggleTab from '../components/workspace/ChatToggleTab';
import ConversationTabsBar from '../components/workspace/ConversationTabsBar';
import WorkspaceChatSidebar from '../components/workspace/WorkspaceChatSidebar';
import { EntityDrawerProvider } from '../components/entity-drawer/EntityDrawerContext';
import AssistantSimulationMenu from '../simulation/AssistantSimulationMenu';
import type { AssistantSimulationPreset } from '../simulation/assistantSimulationPresets';
import SuggestedQueriesDialog from '../components/dialogs/SuggestedQueriesDialog';
import { useSidebarPreference } from '../hooks/useSidebarPreference';

/**
 * XIMON (/ximon), the landing page: shared home header (XIMON | Dashboard),
 * flow tabs with a fixed "+" and right-aligned flow actions (load a sheet, history),
 * the chat column and the AnswerCanvas. A new tab shows the start page.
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
		renameConversation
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
	const sidebar = useSidebarPreference();
	const openSidebar = sidebar.open;

	useIncomingPrompt({ ready: listLoaded, onOpened: openSidebar });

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

	const askFromCanvas = useCallback(
		(prompt: string) => {
			openSidebar();
			void ask(prompt);
		},
		[openSidebar, ask]
	);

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
			<HomeViewHeader
				center={
					<ConversationTabsBar
						embedded
						openTabs={openTabs}
						activeId={activeId}
						inFlightCount={inFlightCount}
						maxConcurrent={maxConcurrent}
						onSelectTab={selectTab}
						onCloseTab={closeTab}
						onCreateDraft={createDraftTab}
						onRenameTab={renameConversation}
						leading={sidebar.isOpen ? null : <ChatToggleTab onExpand={sidebar.toggle} />}
					/>
				}
				actions={<XimonFlowActions savedCount={conversations.length} />}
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
					threadId={activeId}
					open={sidebar.isOpen}
					turns={turns}
					pending={pending}
					archived={isArchived}
					loadingMessages={loadingMessages}
					selectedAnswerId={selectedAnswerId}
					draft={draft}
					concurrencyLimitReached={concurrencyLimitReached}
					maxConcurrent={maxConcurrent}
					simulationMenu={simulationMenu}
					onToggle={sidebar.toggle}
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
					{selection ? (
						<AnswerCanvas
							key={selection.answer.id}
							question={selection.question}
							response={selection.answer.response}
							at={selection.answer.at}
							conversationId={activeThread?.persisted ? activeThread.id : null}
						/>
					) : (
						<CanvasEmptyState
							disabled={promptsDisabled}
							onPick={askFromCanvas}
							onOpenAll={() => setSuggestedDialogOpen(true)}
						/>
					)}
				</Box>
			</Box>

			<SuggestedQueriesDialog
				open={suggestedDialogOpen}
				onClose={() => setSuggestedDialogOpen(false)}
				onPick={askFromCanvas}
				onSimulatePreset={
					import.meta.env.DEV
						? (preset: AssistantSimulationPreset) => {
								openSidebar();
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
