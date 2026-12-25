import { Fragment, useState, type ComponentProps } from 'react';
import { Box, Link, TableBody, TableCell, TableRow, Typography } from '@mui/material';
import ListingFoot from '@/components/data-table/ListingFoot';
import SortableHeadRow from '@/components/data-table/SortableHeadRow';
import { sortRows } from '@/components/data-table/tableSort';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { StatusDot } from '@/components/status-tag/StatusTag';
import type { ServiceOrder } from '@/features/gestation/hooks/useServiceOrders';
import { PHASE_TONES } from '../../../utils/serviceOrderPhase';
import type { QueueSection } from '../../../utils/servicesQueue';
import type { QueueOrderHandlers } from '../queue/ServicesNextStepActions';
import ServicesTableRow from './ServicesTableRow';
import { SERVICES_SORT_VALUES, servicesColumns, type ServicesSort } from './servicesTableModel';

interface ServicesOrdersTableProps extends QueueOrderHandlers {
	/** Closest to closing first: the order of the table until a column is sorted. */
	sections: QueueSection[];
	grouped: boolean;
	caravans: ComponentProps<typeof ServicesTableRow>['caravans'];
	batchNamesOf: (order: ServiceOrder) => string[];
	isInsemination: boolean;
	isApproving: boolean;
	onResetFilters: () => void;
}

/** The band of a phase, when the table is grouped. */
function PhaseBand({ section, colSpan }: { section: QueueSection; colSpan: number }) {
	const { cellSx, headerBg } = useGridCellStyles();

	return (
		<TableRow>
			<TableCell
				colSpan={colSpan}
				sx={{ ...cellSx, height: 36, px: 1.5, bgcolor: headerBg }}
			>
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
					<StatusDot tone={PHASE_TONES[section.phase]} />
					<Typography sx={{ fontSize: 'support', fontWeight: 600, whiteSpace: 'nowrap' }}>
						{`${section.title} · ${section.orders.length}`}
					</Typography>
					<Typography
						noWrap
						sx={{ fontSize: 'support', color: 'text.secondary' }}
					>
						{section.subtitle}
					</Typography>
				</Box>
			</TableCell>
		</TableRow>
	);
}

/** Every open order as a row of one line, sorted by any figure or grouped by its phase. */
export default function ServicesOrdersTable({
	sections,
	grouped,
	caravans,
	batchNamesOf,
	isInsemination,
	isApproving,
	onResetFilters,
	...handlers
}: ServicesOrdersTableProps) {
	const [sort, setSort] = useState<ServicesSort | null>(null);
	const columns = servicesColumns(isInsemination);
	const colSpan = columns.length + 1;
	const orders = sections.flatMap((section) => section.orders);
	const females = orders.reduce((sum, order) => sum + order.female_caravan_ids.length, 0);

	const renderRow = (order: ServiceOrder, index: number) => (
		<ServicesTableRow
			key={order.id}
			order={order}
			index={index}
			batchNames={batchNamesOf(order)}
			caravans={caravans}
			isInsemination={isInsemination}
			isApproving={isApproving}
			{...handlers}
		/>
	);

	return (
		<SheetGrid
			minWidth={isInsemination ? 1340 : 1250}
			maxHeight="calc(var(--page-height, 100vh) - 220px)"
			sx={{ '& table': { tableLayout: 'fixed' } }}
		>
			<SortableHeadRow
				columns={columns}
				sort={sort}
				onSort={setSort}
			/>
			<TableBody>
				{orders.length === 0 && (
					<SheetGridEmptyRow colSpan={colSpan}>
						{'Ninguna orden coincide con los filtros. '}
						<Link
							component="button"
							type="button"
							onClick={onResetFilters}
							sx={{ fontSize: 'inherit', fontWeight: 600 }}
						>
							Quitar filtros
						</Link>
					</SheetGridEmptyRow>
				)}
				{grouped
					? sections.map((section) => (
							<Fragment key={section.phase}>
								<PhaseBand
									section={section}
									colSpan={colSpan}
								/>
								{sortRows(section.orders, sort, SERVICES_SORT_VALUES).map(renderRow)}
							</Fragment>
						))
					: sortRows(orders, sort, SERVICES_SORT_VALUES).map(renderRow)}
			</TableBody>
			{orders.length > 0 && (
				<ListingFoot
					label={`${orders.length} ${orders.length === 1 ? 'orden' : 'órdenes'}`}
					labelSpan={5}
					total={females}
					totalName="vientres"
					restSpan={5}
				/>
			)}
		</SheetGrid>
	);
}
