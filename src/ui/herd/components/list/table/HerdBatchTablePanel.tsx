import { Alert, Stack } from '@mui/material';
import type { useBatchFilters } from 'src/ui/batches/components/filters/useBatchFilters';
import { OwnBatchesEmptyState } from 'src/ui/batches/components/own/OwnBatchesEmptyState';
import HerdBatchesTable, { type HerdBatchesTableProps } from './HerdBatchesTable';
import HerdBatchTableToolbar from './HerdBatchTableToolbar';
import HerdSlimKpis from './HerdSlimKpis';

interface HerdBatchTablePanelProps extends Omit<HerdBatchesTableProps, 'batches'> {
	filtersState: ReturnType<typeof useBatchFilters>;
	emptyBatchesOnly: boolean;
	onCreateBatch: () => void;
}

/** Hacienda as a table: its figures, its filters and the batches, over the same filters as the cards. */
export default function HerdBatchTablePanel({
	filtersState,
	emptyBatchesOnly,
	onCreateBatch,
	...table
}: HerdBatchTablePanelProps) {
	const { filteredBatches, activeFiltersCount, resetFilters } = filtersState;

	if (emptyBatchesOnly && table.totalBatches === 0) {
		return <Alert severity="info">No hay lotes vacíos: todos los lotes propios tienen hacienda.</Alert>;
	}

	return (
		<Stack spacing={1.75}>
			{!emptyBatchesOnly && <HerdSlimKpis batches={filteredBatches} />}
			<HerdBatchTableToolbar
				filtersState={filtersState}
				totalBatches={table.totalBatches}
			/>
			{filteredBatches.length > 0 ? (
				<HerdBatchesTable
					{...table}
					batches={filteredBatches}
				/>
			) : (
				<OwnBatchesEmptyState
					hasActiveFilters={activeFiltersCount > 0}
					onResetFilters={resetFilters}
					onCreateBatch={onCreateBatch}
				/>
			)}
		</Stack>
	);
}
