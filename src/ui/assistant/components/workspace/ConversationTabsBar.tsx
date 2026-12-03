import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import type { ReactNode } from 'react';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ThreadState } from '@/features/assistant/conversationStore';
import ConversationTabItem from './ConversationTabItem';

export interface ConversationTabsBarProps {
	openTabs: ThreadState[];
	activeId: string | null;
	savedCount: number;
	inFlightCount: number;
	maxConcurrent: number;
	historyAnchorEl: HTMLElement | null;
	onSelectTab: (id: string) => void;
	onCloseTab: (id: string) => void;
	onCreateDraft: () => void;
	onRenameTab: (id: string, title: string) => Promise<void>;
	onToggleHistory: (anchor: HTMLElement) => void;
	/** Tabs that are not conversations (e.g. the field sheet being reviewed), after the conversation tabs. */
	extraTabs?: ReactNode;
	/** Actions before "Nuevo flujo" (load a document, printable sheets). */
	extraActions?: ReactNode;
}

/** Scrollable flow tab bar at the top of XIMON: conversations plus, when open, the field sheet. */
export function ConversationTabsBar({
	openTabs,
	activeId,
	savedCount,
	inFlightCount,
	maxConcurrent,
	historyAnchorEl,
	onSelectTab,
	onCloseTab,
	onCreateDraft,
	onRenameTab,
	onToggleHistory,
	extraTabs,
	extraActions
}: ConversationTabsBarProps) {
	return (
		<Box
			sx={{
				display: 'flex',
				alignItems: 'stretch',
				justifyContent: 'space-between',
				borderBottom: 1,
				borderColor: 'divider',
				bgcolor: 'background.paper',
				minHeight: 44,
				px: 1.5,
				gap: 1,
				flexShrink: 0
			}}
		>
			<Box
				role="tablist"
				aria-label="Conversaciones abiertas"
				sx={{
					display: 'flex',
					alignItems: 'stretch',
					flex: 1,
					minWidth: 0,
					overflowX: 'auto',
					gap: 0.5,
					'&::-webkit-scrollbar': { height: 4 },
					'&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 2 }
				}}
			>
				{openTabs.map((tab) => (
					<ConversationTabItem
						key={tab.id}
						tab={tab}
						isActive={tab.id === activeId}
						onSelect={onSelectTab}
						onClose={onCloseTab}
						onRename={onRenameTab}
					/>
				))}
				{extraTabs}
			</Box>

			<Box
				sx={{
					display: 'flex',
					alignItems: 'center',
					gap: 0.75,
					pl: 1,
					borderLeft: 1,
					borderColor: 'divider',
					flexShrink: 0
				}}
			>
				{inFlightCount > 0 && (
					<Tooltip title={`${inFlightCount} de ${maxConcurrent} consultas en ejecución en paralelo`}>
						<Chip
							size="small"
							label={`${inFlightCount}/${maxConcurrent}`}
							sx={{
								height: 22,
								fontSize: '0.7rem',
								fontWeight: 700,
								bgcolor: inFlightCount >= maxConcurrent ? 'warning.light' : 'action.hover',
								color: inFlightCount >= maxConcurrent ? 'warning.contrastText' : 'text.secondary'
							}}
						/>
					</Tooltip>
				)}

				{extraActions}

				<Button
					size="small"
					variant="text"
					onClick={onCreateDraft}
					startIcon={<FuseSvgIcon size={15}>lucide:plus</FuseSvgIcon>}
					sx={{
						textTransform: 'none',
						fontWeight: 600,
						fontSize: '0.8rem',
						color: 'primary.main',
						borderRadius: '6px',
						px: 1.25
					}}
				>
					Nuevo flujo
				</Button>

				<Button
					size="small"
					variant={historyAnchorEl ? 'contained' : 'outlined'}
					onClick={(event) => onToggleHistory(event.currentTarget)}
					startIcon={<FuseSvgIcon size={15}>heroicons-outline:clock</FuseSvgIcon>}
					sx={{
						textTransform: 'none',
						fontWeight: 600,
						fontSize: '0.8rem',
						borderRadius: '6px',
						px: 1.25,
						borderColor: 'divider',
						boxShadow: 'none',
						...(historyAnchorEl ? {} : { color: 'text.primary' })
					}}
				>
					Historial
					{savedCount > 0 && (
						<Box
							component="span"
							sx={{
								ml: 0.75,
								px: 0.6,
								py: 0.1,
								borderRadius: '10px',
								fontSize: '0.68rem',
								fontWeight: 700,
								bgcolor: historyAnchorEl ? 'rgba(255,255,255,0.22)' : 'action.hover'
							}}
						>
							{savedCount}
						</Box>
					)}
				</Button>
			</Box>
		</Box>
	);
}

export default ConversationTabsBar;
