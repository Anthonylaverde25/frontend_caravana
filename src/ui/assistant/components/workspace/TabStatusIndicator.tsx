import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
import type { ThreadState } from '@/features/assistant/conversationStore';
import { tabStatusOf, type TabStatus } from './tabStatus';

const TAB_ACCENT = '#16a34a';

const LABELS: Record<Exclude<TabStatus, null>, string> = {
	running: 'Consulta en curso',
	unread: 'Respuesta sin ver',
	error: 'Hubo un error en esta pestaña'
};

interface TabStatusIndicatorProps {
	tab: Pick<ThreadState, 'pending' | 'unread' | 'error'>;
}

/** A tab's state at a glance: spinner while answering, green dot for an unseen answer, red dot on error. */
export function TabStatusIndicator({ tab }: TabStatusIndicatorProps) {
	const status = tabStatusOf(tab);

	if (!status) return null;

	return (
		<Tooltip title={LABELS[status]}>
			{status === 'running' ? (
				<CircularProgress
					size={12}
					thickness={5}
					aria-label={LABELS[status]}
					sx={{ color: TAB_ACCENT, flexShrink: 0 }}
				/>
			) : (
				<Box
					role="img"
					aria-label={LABELS[status]}
					sx={{
						width: 7,
						height: 7,
						borderRadius: '50%',
						bgcolor: status === 'error' ? 'error.main' : TAB_ACCENT,
						flexShrink: 0
					}}
				/>
			)}
		</Tooltip>
	);
}

export default TabStatusIndicator;
