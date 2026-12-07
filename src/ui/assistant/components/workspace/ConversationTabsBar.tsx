import { useMemo, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { ThreadState } from '@/features/assistant/conversationStore';
import ConversationTabItem from './ConversationTabItem';
import CloseRunningTabDialog from './CloseRunningTabDialog';
import TabsOverflowMenu from './TabsOverflowMenu';
import { splitVisibleTabs } from './splitVisibleTabs';

export interface ConversationTabsBarProps {
	openTabs: ThreadState[];
	activeId: string | null;
	inFlightCount: number;
	maxConcurrent: number;
	onSelectTab: (id: string) => void;
	/** keepRunning: close the tab but let a saved conversation finish its answer. */
	onCloseTab: (id: string, keepRunning?: boolean) => void;
	onCreateDraft: () => void;
	onRenameTab: (id: string, title: string) => Promise<void>;
	/** Before the first tab (e.g. "Chat" while the chat column is collapsed). */
	leading?: ReactNode;
	/** Tabs that are not conversations (e.g. the field sheet being reviewed), after the conversation tabs. */
	extraTabs?: ReactNode;
	/** Right-aligned actions on the tabs bar (e.g. load a sheet, history). */
	trailing?: ReactNode;
	/** When embedded inside HomeViewHeader, omits outer frame borders and horizontal padding. */
	embedded?: boolean;
}

/**
 * XIMON's flow tabs: the open conversations (overflow in "N más"), a "+" fixed right after the last tab,
 * and the parallel-queries counter. Closing a tab that is still answering asks first.
 */
export function ConversationTabsBar({
	openTabs,
	activeId,
	inFlightCount,
	maxConcurrent,
	onSelectTab,
	onCloseTab,
	onCreateDraft,
	onRenameTab,
	leading,
	extraTabs,
	trailing,
	embedded = false
}: ConversationTabsBarProps) {
	const { visible, hidden } = useMemo(() => splitVisibleTabs(openTabs, activeId), [openTabs, activeId]);
	const [closing, setClosing] = useState<ThreadState | null>(null);

	const requestClose = (id: string) => {
		const tab = openTabs.find((candidate) => candidate.id === id);

		if (tab?.pending) setClosing(tab);
		else onCloseTab(id);
	};

	const finishClose = (keepRunning: boolean) => {
		if (closing) onCloseTab(closing.id, keepRunning);

		setClosing(null);
	};

	return (
		<Box
			sx={{
				display: 'flex',
				alignItems: 'stretch',
				gap: 0.5,
				...(embedded
					? {
							flex: 1,
							minWidth: 0,
							minHeight: '100%',
							mb: '-1px'
						}
					: {
							borderBottom: 1,
							borderColor: 'divider',
							bgcolor: 'background.paper',
							minHeight: 44,
							px: 1.5,
							flexShrink: 0
						})
			}}
		>
			{leading && (
				<>
					{leading}
					<Divider
						orientation="vertical"
						flexItem
						sx={{ my: 1.25, mx: 0.5 }}
					/>
				</>
			)}

			<Box
				role="tablist"
				aria-label="Flujos abiertos"
				sx={{
					display: 'flex',
					alignItems: 'stretch',
					minWidth: 0,
					overflowX: 'auto',
					gap: 0.5,
					'&::-webkit-scrollbar': { height: 4 },
					'&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 2 }
				}}
			>
				{visible.map((tab) => (
					<ConversationTabItem
						key={tab.id}
						tab={tab}
						isActive={tab.id === activeId}
						onSelect={onSelectTab}
						onClose={requestClose}
						onRename={onRenameTab}
					/>
				))}
				{extraTabs}
			</Box>

			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, pl: 0.5, flexShrink: 0 }}>
				{hidden.length > 0 && (
					<TabsOverflowMenu
						hiddenTabs={hidden}
						onSelect={onSelectTab}
					/>
				)}
				<Tooltip title="Nuevo flujo">
					<IconButton
						size="small"
						aria-label="Nuevo flujo"
						onClick={onCreateDraft}
						sx={{
							width: 30,
							height: 30,
							borderRadius: '6px',
							border: 1,
							borderStyle: 'dashed',
							borderColor: 'divider',
							color: 'primary.main'
						}}
					>
						<FuseSvgIcon size={16}>heroicons-outline:plus</FuseSvgIcon>
					</IconButton>
				</Tooltip>
			</Box>

			{(inFlightCount > 0 || trailing) && (
				<Box
					sx={{
						ml: 'auto',
						display: 'flex',
						alignItems: 'center',
						gap: 0.5,
						pl: 1,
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
									mr: trailing ? 0.5 : 0,
									fontSize: '0.7rem',
									fontWeight: 700,
									bgcolor: inFlightCount >= maxConcurrent ? 'warning.light' : 'action.hover',
									color: inFlightCount >= maxConcurrent ? 'warning.contrastText' : 'text.secondary'
								}}
							/>
						</Tooltip>
					)}
					{trailing}
				</Box>
			)}

			<CloseRunningTabDialog
				title={closing?.title ?? null}
				canKeepRunning={Boolean(closing?.persisted)}
				onKeepRunning={() => finishClose(true)}
				onCancelQuery={() => finishClose(false)}
				onClose={() => setClosing(null)}
			/>
		</Box>
	);
}

export default ConversationTabsBar;
