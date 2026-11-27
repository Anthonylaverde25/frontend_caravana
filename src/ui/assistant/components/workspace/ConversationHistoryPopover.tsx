import { useEffect, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import { useSnackbar } from 'notistack';
import { useCompany } from '@/contexts/CompanyContext';
import type { AssistantConversationSummary } from '@/core/assistant/domain/AssistantTypes';
import { assistantRepository } from '@/core/assistant/infrastructure/repositories/ApiAssistantRepository';
import type { ThreadState } from '@/features/assistant/conversationStore';
import ConversationHistoryHeader from './ConversationHistoryHeader';
import ConversationHistoryItem from './ConversationHistoryItem';

interface ConversationHistoryPopoverProps {
	anchorEl: HTMLElement | null;
	openTabIds: string[];
	threadsById: Record<string, ThreadState>;
	onClose: () => void;
	onOpenConversation: (id: string) => Promise<boolean>;
	onRename: (id: string, title: string) => Promise<void>;
	onArchive: (id: string, archived: boolean) => Promise<void>;
	onDelete: (id: string) => Promise<void>;
}

/** Popover listing saved conversations for the active company with search, archive filter, and CRUD actions. */
export function ConversationHistoryPopover({
	anchorEl,
	openTabIds,
	threadsById,
	onClose,
	onOpenConversation,
	onRename,
	onArchive,
	onDelete
}: ConversationHistoryPopoverProps) {
	const open = Boolean(anchorEl);
	const { activeCompanyId } = useCompany();
	const { enqueueSnackbar } = useSnackbar();
	const [filter, setFilter] = useState<'active' | 'archived'>('active');
	const [search, setSearch] = useState('');
	const [items, setItems] = useState<AssistantConversationSummary[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [busyId, setBusyId] = useState<string | null>(null);

	const requestSeqRef = useRef(0);
	const activeCompanyRef = useRef<number | null>(activeCompanyId ?? null);
	activeCompanyRef.current = activeCompanyId ?? null;

	// Clear stale history state immediately whenever the active company changes.
	useEffect(() => {
		requestSeqRef.current += 1;
		setItems([]);
		setError(null);
		setBusyId(null);
		setLoading(false);
	}, [activeCompanyId]);

	useEffect(() => {
		if (!open || activeCompanyId == null) return undefined;

		let cancelled = false;
		const seq = requestSeqRef.current + 1;
		requestSeqRef.current = seq;

		const timer = setTimeout(() => {
			setLoading(true);
			setError(null);

			void assistantRepository
				.listConversations({ archived: filter === 'archived', limit: 50, search })
				.then((result) => {
					if (cancelled || requestSeqRef.current !== seq) return;

					setItems(result);
				})
				.catch(() => {
					if (cancelled || requestSeqRef.current !== seq) return;

					setError('No se pudo cargar el historial de conversaciones.');
				})
				.finally(() => {
					if (cancelled || requestSeqRef.current !== seq) return;

					setLoading(false);
				});
		}, 200);

		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	}, [open, filter, search, activeCompanyId]);

	const handleOpen = async (id: string) => {
		const ok = await onOpenConversation(id);

		if (ok) {
			onClose();
		} else {
			enqueueSnackbar('No se pudo abrir la conversación seleccionada.', { variant: 'error' });
		}
	};

	const handleRename = async (id: string, title: string) => {
		const companyId = activeCompanyRef.current;
		setBusyId(id);

		try {
			await onRename(id, title);

			if (activeCompanyRef.current !== companyId) return;

			setItems((prev) => prev.map((it) => (it.id === id ? { ...it, title } : it)));
			enqueueSnackbar('Conversación renombrada.', { variant: 'success' });
		} catch {
			if (activeCompanyRef.current === companyId) {
				enqueueSnackbar('No se pudo renombrar la conversación.', { variant: 'error' });
			}
		} finally {
			if (activeCompanyRef.current === companyId) setBusyId(null);
		}
	};

	const handleArchiveToggle = async (id: string, archived: boolean) => {
		const companyId = activeCompanyRef.current;
		setBusyId(id);

		try {
			await onArchive(id, archived);

			if (activeCompanyRef.current !== companyId) return;

			setItems((prev) => prev.filter((it) => it.id !== id));
			enqueueSnackbar(archived ? 'Conversación archivada.' : 'Conversación restaurada.', { variant: 'success' });
		} catch {
			if (activeCompanyRef.current === companyId) {
				enqueueSnackbar('No se pudo actualizar el estado de la conversación.', { variant: 'error' });
			}
		} finally {
			if (activeCompanyRef.current === companyId) setBusyId(null);
		}
	};

	const handleDelete = async (id: string) => {
		const companyId = activeCompanyRef.current;
		setBusyId(id);

		try {
			await onDelete(id);

			if (activeCompanyRef.current !== companyId) return;

			setItems((prev) => prev.filter((it) => it.id !== id));
			enqueueSnackbar('Conversación eliminada.', { variant: 'success' });
		} catch {
			if (activeCompanyRef.current === companyId) {
				enqueueSnackbar('No se pudo eliminar la conversación.', { variant: 'error' });
			}
		} finally {
			if (activeCompanyRef.current === companyId) setBusyId(null);
		}
	};

	return (
		<Popover
			open={open}
			anchorEl={anchorEl}
			onClose={onClose}
			anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
			transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			slotProps={{
				paper: {
					sx: {
						mt: 0.75,
						width: 390,
						maxWidth: '94vw',
						maxHeight: 520,
						borderRadius: '8px',
						boxShadow: 3,
						border: 1,
						borderColor: 'divider',
						display: 'flex',
						flexDirection: 'column',
						overflow: 'hidden'
					}
				}
			}}
		>
			<ConversationHistoryHeader
				search={search}
				filter={filter}
				onSearchChange={setSearch}
				onFilterChange={setFilter}
				onClose={onClose}
			/>

			<Box sx={{ flex: 1, overflowY: 'auto', minHeight: 160 }}>
				{error && (
					<Alert
						severity="error"
						sx={{ m: 1.5, fontSize: '0.78rem', py: 0.5 }}
					>
						{error}
					</Alert>
				)}

				{loading ? (
					<Box sx={{ py: 5, display: 'flex', justifyContent: 'center' }}>
						<CircularProgress size={22} />
					</Box>
				) : items.length === 0 ? (
					<Box sx={{ py: 5, px: 3, textAlign: 'center' }}>
						<Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>
							{search.trim()
								? 'No encontramos conversaciones con ese filtro.'
								: filter === 'archived'
									? 'No tenés conversaciones archivadas.'
									: 'Todavía no hay conversaciones guardadas.'}
						</Typography>
					</Box>
				) : (
					items.map((item) => (
						<ConversationHistoryItem
							key={item.id}
							item={item}
							isOpen={openTabIds.includes(item.id)}
							isPending={Boolean(threadsById[item.id]?.pending)}
							archivedView={filter === 'archived'}
							busy={busyId === item.id}
							onOpen={(id) => void handleOpen(id)}
							onRename={handleRename}
							onArchiveToggle={handleArchiveToggle}
							onDelete={handleDelete}
						/>
					))
				)}
			</Box>
		</Popover>
	);
}

export default ConversationHistoryPopover;
