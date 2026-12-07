import { useCallback, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import { useNavigate } from 'react-router';
import { useAssistantConversations } from '@/features/assistant/hooks/useAssistantConversations';
import type { ThreadState } from '@/features/assistant/conversationStore';
import ConversationTabsBar from '@/ui/assistant/components/workspace/ConversationTabsBar';
import ConversationHistoryPopover from '@/ui/assistant/components/workspace/ConversationHistoryPopover';
import WorkTemplateScanView from '@/ui/work-templates/views/WorkTemplateScanView';
import XimonFlowActions from '../components/XimonFlowActions';
import SheetFlowTab from '../components/SheetFlowTab';
import PrintableSheetsDialog from '../components/PrintableSheetsDialog';
import LeaveSheetDialog from '../components/LeaveSheetDialog';
import { usePrintableSheets } from '../hooks/usePrintableSheets';
import { useLeaveSheetGuard } from '../hooks/useLeaveSheetGuard';
import { XIMON_ROUTE } from '../ximonRoutes';

/**
 * XIMON's sheet flow (/ximon/planilla/:code): the field sheet read by AI, reviewed next to the
 * original. The conversation tabs stay in the same bar; switching to one leaves the sheet.
 */
function XimonSheetView() {
	const navigate = useNavigate();
	const conversations = useAssistantConversations();
	const printables = usePrintableSheets();
	const [reading, setReading] = useState<{ code: string | null; inReview: boolean }>({ code: null, inReview: false });
	const leaveGuard = useLeaveSheetGuard(reading.inReview);
	const [historyAnchorEl, setHistoryAnchorEl] = useState<HTMLElement | null>(null);

	const handleReadingChange = useCallback(
		(next: { code: string; inReview: boolean }) =>
			setReading({ code: next.inReview ? next.code : null, inReview: next.inReview }),
		[]
	);

	const goToConversations = useCallback(
		(beforeLeaving?: () => void) =>
			leaveGuard.guard(() => {
				beforeLeaving?.();
				navigate(XIMON_ROUTE);
			}),
		[leaveGuard, navigate]
	);

	const openTabsById = useMemo(
		() => Object.fromEntries(conversations.openTabs.map((tab) => [tab.id, tab])) as Record<string, ThreadState>,
		[conversations.openTabs]
	);

	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, flex: 1 }}>
			<ConversationTabsBar
				openTabs={conversations.openTabs}
				activeId={null}
				savedCount={conversations.conversations.length}
				inFlightCount={conversations.inFlightCount}
				maxConcurrent={conversations.maxConcurrent}
				historyAnchorEl={historyAnchorEl}
				onSelectTab={(id) => goToConversations(() => conversations.selectTab(id))}
				onCloseTab={conversations.closeTab}
				onCreateDraft={() => goToConversations(() => conversations.createDraftTab())}
				onRenameTab={conversations.renameConversation}
				onToggleHistory={(anchor) => setHistoryAnchorEl((prev) => (prev ? null : anchor))}
				extraTabs={
					<SheetFlowTab
						code={reading.code}
						inReview={reading.inReview}
					/>
				}
				extraActions={<XimonFlowActions onOpenPrintables={printables.open} />}
			/>

			<Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
				<WorkTemplateScanView onReadingChange={handleReadingChange} />
			</Box>

			<ConversationHistoryPopover
				anchorEl={historyAnchorEl}
				openTabIds={conversations.openTabs.map((tab) => tab.id)}
				threadsById={openTabsById}
				onClose={() => setHistoryAnchorEl(null)}
				onOpenConversation={async (id) => {
					setHistoryAnchorEl(null);
					goToConversations(() => void conversations.openConversation(id));
					return true;
				}}
				onRename={conversations.renameConversation}
				onArchive={conversations.archiveConversation}
				onDelete={conversations.deleteConversation}
			/>
			<PrintableSheetsDialog
				open={printables.isOpen}
				onClose={printables.close}
			/>
			<LeaveSheetDialog
				open={leaveGuard.asking}
				onStay={leaveGuard.stay}
				onLeave={leaveGuard.leave}
			/>
		</Box>
	);
}

export default XimonSheetView;
