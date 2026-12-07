import { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useSnackbar } from 'notistack';
import { Link, useNavigate } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { useAssistantConversations } from '@/features/assistant/hooks/useAssistantConversations';
import type { ThreadState } from '@/features/assistant/conversationStore';
import HomeViewHeader from '@/ui/home/components/HomeViewHeader';
import { headerActionSx } from '@/ui/home/components/headerActionSx';
import HistoryFilters from '../components/history/HistoryFilters';
import HistoryList from '../components/history/HistoryList';
import { useConversationHistory, type HistoryFilter } from '../hooks/useConversationHistory';
import { XIMON_ROUTE } from '../ximonRoutes';

/**
 * XIMON's history (/ximon/historial): every saved conversation, searchable, with the active/archived
 * filter and rename, archive and delete per row. Opening one takes it to its tab in XIMON.
 */
function XimonHistoryView() {
	const navigate = useNavigate();
	const { enqueueSnackbar } = useSnackbar();
	const conversations = useAssistantConversations();
	const [filter, setFilter] = useState<HistoryFilter>('active');
	const [search, setSearch] = useState('');
	const history = useConversationHistory(filter, search, {
		onRename: conversations.renameConversation,
		onArchive: conversations.archiveConversation,
		onDelete: conversations.deleteConversation
	});

	const threadsById = useMemo(
		() => Object.fromEntries(conversations.openTabs.map((tab) => [tab.id, tab])) as Record<string, ThreadState>,
		[conversations.openTabs]
	);

	const openConversation = async (id: string) => {
		const ok = await conversations.openConversation(id);

		if (ok) navigate(XIMON_ROUTE);
		else enqueueSnackbar('No se pudo abrir la conversación seleccionada.', { variant: 'error' });
	};

	const startNewFlow = () => {
		conversations.createDraftTab();
		navigate(XIMON_ROUTE);
	};

	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, flex: 1 }}>
			<HomeViewHeader
				actions={
					<Button
						size="small"
						variant="text"
						component={Link}
						to={XIMON_ROUTE}
						startIcon={<FuseSvgIcon size={16}>heroicons-outline:arrow-left</FuseSvgIcon>}
						sx={headerActionSx}
					>
						Volver a los flujos
					</Button>
				}
			/>

			<Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', bgcolor: 'background.default' }}>
				<Box
					sx={{
						maxWidth: 1100,
						mx: 'auto',
						px: { xs: 2, sm: 4 },
						py: { xs: 3, sm: 4 },
						display: 'flex',
						flexDirection: 'column',
						gap: 2.5
					}}
				>
					<Box
						sx={{
							display: 'flex',
							flexWrap: 'wrap',
							alignItems: 'flex-end',
							justifyContent: 'space-between',
							gap: 2
						}}
					>
						<Box>
							<Typography
								component="h1"
								sx={{ fontSize: '1.375rem', fontWeight: 700, color: 'text.primary' }}
							>
								Historial de conversaciones
							</Typography>
							<Typography sx={{ fontSize: '0.875rem', color: 'text.secondary', mt: 0.5 }}>
								Abrí una para retomarla en su pestaña. Cerrar una pestaña no la borra: queda acá.
							</Typography>
						</Box>
						<Button
							variant="contained"
							onClick={startNewFlow}
							startIcon={<FuseSvgIcon size={18}>heroicons-outline:plus</FuseSvgIcon>}
							sx={{
								bgcolor: 'primary.main',
								color: 'primary.contrastText',
								px: 2.5,
								fontWeight: 700,
								borderRadius: '6px',
								textTransform: 'none',
								boxShadow: 'none',
								'&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' }
							}}
						>
							Nuevo flujo
						</Button>
					</Box>

					<HistoryFilters
						search={search}
						filter={filter}
						onSearchChange={setSearch}
						onFilterChange={setFilter}
					/>

					<HistoryList
						items={history.items}
						loading={history.loading}
						error={history.error}
						busyId={history.busyId}
						filter={filter}
						searching={Boolean(search.trim())}
						openTabIds={conversations.openTabs.map((tab) => tab.id)}
						threadsById={threadsById}
						onOpen={(id) => void openConversation(id)}
						onRename={history.rename}
						onArchiveToggle={history.archiveToggle}
						onDelete={history.remove}
					/>
				</Box>
			</Box>
		</Box>
	);
}

export default XimonHistoryView;
