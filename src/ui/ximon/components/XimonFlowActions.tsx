import Box from '@mui/material/Box';
import { headerActionCellsContainerSx } from '@/ui/home/components/headerActionCellSx';
import HistoryLinkButton from './HistoryLinkButton';
import LoadDocumentButton from './LoadDocumentButton';

interface XimonFlowActionsProps {
	savedCount: number;
}

/** XIMON's right-edge cell actions: load a field sheet and go to the history. Blank sheets live in Settings. */
export function XimonFlowActions({ savedCount }: XimonFlowActionsProps) {
	return (
		<Box sx={headerActionCellsContainerSx}>
			<LoadDocumentButton />
			<HistoryLinkButton savedCount={savedCount} />
		</Box>
	);
}

export default XimonFlowActions;
