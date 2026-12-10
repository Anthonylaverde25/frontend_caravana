import { useEffect, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import type { BatchCategoryCount } from '@/core/batches/domain/entities/BatchOverview';
import type { CaravanSummary } from '@/core/caravans/domain/entities/CaravanSummary';
import { useCaravansSummary } from '@/features/caravans/hooks/useCaravansSummary';
import BatchCaravansToolbar from './BatchCaravansToolbar';
import BatchCaravansGrid from './BatchCaravansGrid';

interface BatchCaravansListProps {
	batchId: number;
	categories: BatchCategoryCount[];
	highlightId: number | null;
	onOpen: (caravan: CaravanSummary) => void;
}

const PER_PAGE = 10;
const DEBOUNCE_MS = 300;
const pagerSx = {
	height: 30,
	px: 1.5,
	fontSize: '0.75rem',
	fontWeight: 600,
	textTransform: 'none',
	borderRadius: '6px'
} as const;

/** Every caravan of the batch, ten at a time, filtered by category or tag on the server. */
export function BatchCaravansList({ batchId, categories, highlightId, onOpen }: BatchCaravansListProps) {
	const [searchInput, setSearchInput] = useState('');
	const [search, setSearch] = useState('');
	const [categoryId, setCategoryId] = useState<number | null>(null);
	const [page, setPage] = useState(1);

	useEffect(() => {
		const handle = setTimeout(() => setSearch(searchInput), DEBOUNCE_MS);
		return () => clearTimeout(handle);
	}, [searchInput]);
	useEffect(() => setPage(1), [search, categoryId]);

	const { data, isLoading, isFetching } = useCaravansSummary({
		batchId,
		search,
		sort: 'identification',
		page,
		perPage: PER_PAGE,
		categoryId: categoryId ?? undefined
	});
	const rows = data?.data ?? [];
	const total = data?.meta.total ?? null;
	const lastPage = data?.meta.last_page ?? 1;
	const offset = (page - 1) * PER_PAGE;

	return (
		<Box sx={{ px: 3, pt: 2, pb: 2.25, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
			<BatchCaravansToolbar
				total={total}
				categories={categories}
				categoryId={categoryId}
				search={searchInput}
				onCategoryChange={setCategoryId}
				onSearchChange={setSearchInput}
			/>
			<Box sx={{ opacity: isFetching && !isLoading ? 0.6 : 1, transition: 'opacity 0.2s' }}>
				<BatchCaravansGrid
					rows={rows}
					offset={offset}
					loading={isLoading}
					emptyMessage={
						search || categoryId !== null
							? 'Ninguna caravana coincide con los filtros.'
							: 'El lote todavía no tiene caravanas.'
					}
					highlightId={highlightId}
					onOpen={onOpen}
				/>
			</Box>
			<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
				<Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
					{total ? `${offset + 1}–${Math.min(offset + PER_PAGE, total)} de ${total}` : ''}
				</Typography>
				<Box sx={{ display: 'flex', gap: 0.75 }}>
					<Button
						variant="outlined"
						color="inherit"
						disabled={page <= 1}
						onClick={() => setPage(page - 1)}
						sx={pagerSx}
					>
						Anterior
					</Button>
					<Button
						variant="outlined"
						color="inherit"
						disabled={page >= lastPage}
						onClick={() => setPage(page + 1)}
						sx={pagerSx}
					>
						Siguiente
					</Button>
				</Box>
			</Box>
		</Box>
	);
}

export default BatchCaravansList;
