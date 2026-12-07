import { useCallback, useState } from 'react';
import Box from '@mui/material/Box';
import { useNavigate } from 'react-router';
import { useAssistantConversations } from '@/features/assistant/hooks/useAssistantConversations';
import ConversationTabsBar from '@/ui/assistant/components/workspace/ConversationTabsBar';
import HomeViewHeader from '@/ui/home/components/HomeViewHeader';
import WorkTemplateScanView from '@/ui/work-templates/views/WorkTemplateScanView';
import XimonFlowActions from '../components/XimonFlowActions';
import SheetFlowTab from '../components/SheetFlowTab';
import LeaveSheetDialog from '../components/LeaveSheetDialog';
import { useLeaveSheetGuard } from '../hooks/useLeaveSheetGuard';
import { XIMON_ROUTE } from '../ximonRoutes';

/**
 * XIMON's sheet flow (/ximon/planilla/:code): the field sheet read by AI, reviewed next to the
 * original. The conversation tabs stay in the same bar; switching to one leaves the sheet.
 */
function XimonSheetView() {
	const navigate = useNavigate();
	const conversations = useAssistantConversations();
	const [reading, setReading] = useState<{ code: string | null; inReview: boolean }>({ code: null, inReview: false });
	const leaveGuard = useLeaveSheetGuard(reading.inReview);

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

	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, flex: 1 }}>
			<HomeViewHeader
				center={
					<ConversationTabsBar
						embedded
						openTabs={conversations.openTabs}
						activeId={null}
						inFlightCount={conversations.inFlightCount}
						maxConcurrent={conversations.maxConcurrent}
						onSelectTab={(id) => goToConversations(() => conversations.selectTab(id))}
						onCloseTab={conversations.closeTab}
						onCreateDraft={() => goToConversations(() => conversations.createDraftTab())}
						onRenameTab={conversations.renameConversation}
						extraTabs={
							<SheetFlowTab
								code={reading.code}
								inReview={reading.inReview}
							/>
						}
					/>
				}
				actions={<XimonFlowActions savedCount={conversations.conversations.length} />}
			/>

			<Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
				<WorkTemplateScanView onReadingChange={handleReadingChange} />
			</Box>

			<LeaveSheetDialog
				open={leaveGuard.asking}
				onStay={leaveGuard.stay}
				onLeave={leaveGuard.leave}
			/>
		</Box>
	);
}

export default XimonSheetView;
