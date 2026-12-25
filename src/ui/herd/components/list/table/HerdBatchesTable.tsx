import { Fragment, useState } from 'react';
import { TableBody, TableCell, TableRow } from '@mui/material';
import ListingFoot from '@/components/data-table/ListingFoot';
import SortableHeadRow from '@/components/data-table/SortableHeadRow';
import { sortRows } from '@/components/data-table/tableSort';
import { useListingCellStyles } from '@/components/data-table/useListingCellStyles';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { CaravanSummary } from '@/core/caravans/domain/entities/CaravanSummary';
import MoveBatchToPaddockDialog from '@/ui/paddocks/components/move/MoveBatchToPaddockDialog';
import HerdBatchExpandedPanel from '../row/HerdBatchExpandedPanel';
import HerdBatchTableRow, { type HerdBatchTableHandlers } from './HerdBatchTableRow';
import { HERD_COLUMNS, HERD_SORT_VALUES, type HerdSort } from './herdBatchTableModel';

export interface HerdBatchesTableProps extends HerdBatchTableHandlers {
	batches: Batch[];
	totalBatches: number;
	/** The caravan open in the detail drawer, marked in the open row. */
	selectedCaravanId: number | null;
	onViewCaravan: (caravan: CaravanSummary) => void;
	onWeighCaravan: (caravan: CaravanSummary) => void;
}

const COL_SPAN = HERD_COLUMNS.length + 1;

/** Every own batch as a row; the arrow opens its summary and latest caravans inside the table. */
export default function HerdBatchesTable({
	batches,
	totalBatches,
	selectedCaravanId,
	onViewCaravan,
	onWeighCaravan,
	...handlers
}: HerdBatchesTableProps) {
	const { cellSx } = useListingCellStyles();
	const [sort, setSort] = useState<HerdSort | null>(null);
	const [expandedId, setExpandedId] = useState<number | null>(null);
	const [moving, setMoving] = useState<Batch | null>(null);

	return (
		<>
			<SheetGrid
				minWidth={1240}
				maxHeight="calc(var(--page-height, 100vh) - 318px)"
				sx={{ minHeight: { sm: expandedId === null ? 0 : 320 }, '& > table': { tableLayout: 'fixed' } }}
			>
				<SortableHeadRow
					columns={HERD_COLUMNS}
					sort={sort}
					onSort={setSort}
					leading=""
				/>
				<TableBody>
					{sortRows(batches, sort, HERD_SORT_VALUES).map((batch, index) => (
						<Fragment key={batch.id}>
							<HerdBatchTableRow
								batch={batch}
								index={index}
								expanded={expandedId === batch.id}
								onToggle={() => setExpandedId(expandedId === batch.id ? null : batch.id)}
								onMove={setMoving}
								{...handlers}
							/>
							{expandedId === batch.id && (
								<TableRow>
									<TableCell
										colSpan={COL_SPAN}
										sx={{ ...cellSx, bgcolor: 'background.paper' }}
									>
										<HerdBatchExpandedPanel
											batch={batch}
											selectedCaravanId={selectedCaravanId}
											onViewCaravan={onViewCaravan}
											onWeighCaravan={onWeighCaravan}
										/>
									</TableCell>
								</TableRow>
							)}
						</Fragment>
					))}
				</TableBody>
				<ListingFoot
					label={`${batches.length} de ${totalBatches} lotes`}
					labelSpan={3}
					total={batches.reduce((sum, batch) => sum + batch.head_count, 0)}
					totalName="cabezas"
					restSpan={6}
				/>
			</SheetGrid>
			{moving && (
				<MoveBatchToPaddockDialog
					open
					onClose={() => setMoving(null)}
					batch={{ id: moving.id, name: moving.name, currentPaddock: moving.current_paddock }}
				/>
			)}
		</>
	);
}
