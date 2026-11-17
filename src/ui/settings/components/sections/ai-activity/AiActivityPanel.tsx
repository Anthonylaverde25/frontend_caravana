import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, CircularProgress, Stack, TablePagination } from '@mui/material';
import useDebounce from '@fuse/hooks/useDebounce';
import { useAiClientWrites } from '@/features/ai-activity/hooks/useAiClientWrites';
import type { AiClientWrite, AiClientWriteFilters } from '@/features/ai-activity/types';
import { useEntityDrawer } from '@/ui/assistant/components/entity-drawer/EntityDrawerContext';
import AiActivityDetailDialog from './AiActivityDetailDialog';
import AiActivityGrid from './AiActivityGrid';
import AiActivityToolbar, { type AiActivityToolbarValue } from './AiActivityToolbar';

const PER_PAGE_OPTIONS = [25, 50, 100];

/** Filters, page and the open detail of Registros de IA; the grid and the dialog only present. */
export default function AiActivityPanel() {
	const navigate = useNavigate();
	const drawer = useEntityDrawer();
	const [toolbar, setToolbar] = useState<AiActivityToolbarValue>({
		channel: 'all',
		action: '',
		from: '',
		to: '',
		query: ''
	});
	const [search, setSearch] = useState('');
	const [page, setPage] = useState(1);
	const [perPage, setPerPage] = useState(50);
	const [detail, setDetail] = useState<AiClientWrite | null>(null);

	const applySearch = useDebounce((value: string) => {
		setSearch(value.trim());
		setPage(1);
	}, 350);

	const onToolbarChange = (patch: Partial<AiActivityToolbarValue>) => {
		setToolbar((current) => ({ ...current, ...patch }));

		if (patch.query !== undefined) {
			applySearch(patch.query);
		} else {
			setPage(1);
		}
	};

	const filters = useMemo<AiClientWriteFilters>(
		() => ({
			channel: toolbar.channel === 'all' ? undefined : toolbar.channel,
			action: toolbar.action || undefined,
			from: toolbar.from || undefined,
			to: toolbar.to || undefined,
			search: search || undefined,
			page,
			per_page: perPage
		}),
		[toolbar.channel, toolbar.action, toolbar.from, toolbar.to, search, page, perPage]
	);
	const { data, isLoading, isError, error } = useAiClientWrites(filters);
	const rows = data?.items ?? [];

	const openSubject = useCallback(
		(row: AiClientWrite) => {
			setDetail(null);

			// Tasks have no drawer of their own: their screen lists them.
			if (row.subject.type === 'task') {
				navigate('/tasks');
				return;
			}

			drawer?.openEntity({ kind: row.subject.type, id: row.subject.id, label: row.subject.label });
		},
		[drawer, navigate]
	);

	const siblings = detail ? rows.filter((r) => r.operation_id === detail.operation_id && r.id !== detail.id) : [];
	const message = (error as { response?: { data?: { message?: string } } } | null)?.response?.data?.message;

	return (
		<Stack spacing={2}>
			<AiActivityToolbar
				value={toolbar}
				onChange={onToolbarChange}
				counts={data?.channelCounts}
			/>
			{isLoading ? (
				<CircularProgress
					size={28}
					sx={{ alignSelf: 'center', my: 6 }}
				/>
			) : isError ? (
				<Alert
					severity="error"
					sx={{ borderRadius: '6px' }}
				>
					{message ?? 'No se pudieron cargar los registros de IA.'}
				</Alert>
			) : (
				<>
					<AiActivityGrid
						rows={rows}
						offset={(page - 1) * perPage}
						onOpenSubject={openSubject}
						onOpenDetail={setDetail}
					/>
					<TablePagination
						component="div"
						count={data?.total ?? 0}
						page={page - 1}
						onPageChange={(_, next) => setPage(next + 1)}
						rowsPerPage={perPage}
						rowsPerPageOptions={PER_PAGE_OPTIONS}
						onRowsPerPageChange={(e) => {
							setPerPage(Number(e.target.value));
							setPage(1);
						}}
						labelRowsPerPage="Filas por página"
						labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
						sx={{ borderTop: 0 }}
					/>
				</>
			)}
			<AiActivityDetailDialog
				row={detail}
				siblings={siblings}
				onClose={() => setDetail(null)}
				onOpenSubject={openSubject}
			/>
		</Stack>
	);
}
