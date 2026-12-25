import { Fragment, useMemo, useState } from 'react';
import { Box, Stack, TableBody, TableCell, TableRow } from '@mui/material';
import ListingFoot from '@/components/data-table/ListingFoot';
import SlimKpiStrip from '@/components/data-table/SlimKpiStrip';
import SortableHeadRow from '@/components/data-table/SortableHeadRow';
import { sortRows } from '@/components/data-table/tableSort';
import { useListingCellStyles } from '@/components/data-table/useListingCellStyles';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import type { CaravanSummary } from '@/core/caravans/domain/entities/CaravanSummary';
import GestationFiltersBar from '../GestationFiltersBar';
import { computeGestationBatchStats, type GestationBatchGroup } from '../gestationListUtils';
import GestationBatchCaravansTable from '../row/GestationBatchCaravansTable';
import GestationBatchOverviewAside from '../row/GestationBatchOverviewAside';
import type { useGestationBatchGroups } from '../useGestationBatchGroups';
import GestationTableRow from './GestationTableRow';
import { GESTATION_COLUMNS, GESTATION_SORT_VALUES, gestationSlimKpis, type GestationSort } from './gestationTableModel';

interface GestationTablePanelProps {
	listing: ReturnType<typeof useGestationBatchGroups>;
	selectedCaravanId: number | null;
	onViewCaravan: (caravan: CaravanSummary) => void;
	onEditCaravan: (caravan: CaravanSummary) => void;
	onWeighCaravan: (caravan: CaravanSummary) => void;
	onAbortCaravan: (caravan: CaravanSummary) => void;
	onOpenServiceOrder: (serviceOrderId: number) => void;
}

const COL_SPAN = GESTATION_COLUMNS.length + 1;

/** Preñez y monitoreo as a table: the batches in one line each, opening to their pregnant females. */
export default function GestationTablePanel({
	listing,
	selectedCaravanId,
	onOpenServiceOrder,
	...caravanHandlers
}: GestationTablePanelProps) {
	const { filters, setFilters, resetFilters, activeFiltersCount, allBatchGroups, filteredGroups } = listing;
	const { cellSx } = useListingCellStyles();
	const [sort, setSort] = useState<GestationSort | null>(null);
	const [expandedId, setExpandedId] = useState<GestationBatchGroup['id'] | null>(null);
	const kpis = useMemo(() => gestationSlimKpis(allBatchGroups), [allBatchGroups]);
	const entries = useMemo(
		() => filteredGroups.map((group) => ({ group, stats: computeGestationBatchStats(group.caravans) })),
		[filteredGroups]
	);

	return (
		<Stack
			component="main"
			spacing={1.75}
		>
			<SlimKpiStrip
				ariaLabel="Resumen"
				items={kpis}
			/>
			<GestationFiltersBar
				inline
				filters={filters}
				activeFiltersCount={activeFiltersCount}
				onSearchChange={(search) => setFilters((prev) => ({ ...prev, search }))}
				onStageChange={(stage) => setFilters((prev) => ({ ...prev, stage }))}
				onRiskChange={(risk) => setFilters((prev) => ({ ...prev, risk }))}
				onAlertFilterChange={(alertFilter) => setFilters((prev) => ({ ...prev, alertFilter }))}
				onResetFilters={resetFilters}
			/>
			<SheetGrid
				minWidth={1240}
				maxHeight="calc(var(--page-height, 100vh) - 290px)"
				sx={{ minHeight: { sm: expandedId === null ? 0 : 320 }, '& > table': { tableLayout: 'fixed' } }}
			>
				<SortableHeadRow
					columns={GESTATION_COLUMNS}
					sort={sort}
					onSort={setSort}
					leading=""
				/>
				<TableBody>
					{entries.length === 0 && (
						<SheetGridEmptyRow colSpan={COL_SPAN}>
							{activeFiltersCount > 0
								? 'Ningún vientre gestante coincide con los filtros.'
								: 'No hay vientres en gestación. Los lotes aparecen acá cuando se registra un tacto con preñadas.'}
						</SheetGridEmptyRow>
					)}
					{sortRows(entries, sort, GESTATION_SORT_VALUES).map((entry, index) => {
						const { group, stats } = entry;
						const expanded = expandedId === group.id;

						return (
							<Fragment key={String(group.id)}>
								<GestationTableRow
									entry={entry}
									index={index}
									expanded={expanded}
									onToggle={() => setExpandedId(expanded ? null : group.id)}
									onOpenServiceOrder={onOpenServiceOrder}
								/>
								{expanded && (
									<TableRow>
										<TableCell
											colSpan={COL_SPAN}
											sx={{ ...cellSx, bgcolor: 'background.paper' }}
										>
											<Box
												sx={{
													display: 'grid',
													gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '260px minmax(0, 1fr)' }
												}}
											>
												<GestationBatchOverviewAside stats={stats} />
												<Box sx={{ minWidth: 0 }}>
													<GestationBatchCaravansTable
														batchId={group.id}
														caravans={group.caravans}
														highlightId={selectedCaravanId}
														{...caravanHandlers}
													/>
												</Box>
											</Box>
										</TableCell>
									</TableRow>
								)}
							</Fragment>
						);
					})}
				</TableBody>
				{entries.length > 0 && (
					<ListingFoot
						label={`${entries.length} de ${allBatchGroups.length} lotes`}
						labelSpan={3}
						total={entries.reduce((sum, { stats }) => sum + stats.total, 0)}
						totalName="vientres gestantes"
						restSpan={6}
					/>
				)}
			</SheetGrid>
		</Stack>
	);
}
