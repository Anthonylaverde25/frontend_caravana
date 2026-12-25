import { Fragment, useState } from 'react';
import { Link, TableBody, TableCell, TableRow } from '@mui/material';
import ListingFoot from '@/components/data-table/ListingFoot';
import SortableHeadRow from '@/components/data-table/SortableHeadRow';
import { sortRows } from '@/components/data-table/tableSort';
import { useListingCellStyles } from '@/components/data-table/useListingCellStyles';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import type { BirthOrderWithRoll } from '@/features/birth-orders/types';
import type { BirthOrderRowHandlers } from './BirthOrderRowActions';
import BirthOrderTableRoll from './BirthOrderTableRoll';
import BirthOrderTableRow from './BirthOrderTableRow';
import { BIRTH_ORDERS_COLUMNS, BIRTH_ORDERS_SORT_VALUES, type BirthOrdersSort, type BirthOrdersSortKey } from './birthOrdersTableModel';

interface BirthOrdersTableProps extends BirthOrderRowHandlers {
	orders: BirthOrderWithRoll[];
	totalOrders: number;
	onResetFilters: () => void;
}

const COL_SPAN = BIRTH_ORDERS_COLUMNS.length + 1;

/** Every birth order as a row of one line; the arrow opens its females inside the table. */
export default function BirthOrdersTable({ orders, totalOrders, onResetFilters, ...handlers }: BirthOrdersTableProps) {
	const { cellSx } = useListingCellStyles();
	const [sort, setSort] = useState<BirthOrdersSort | null>(null);
	const [expandedId, setExpandedId] = useState<number | null>(null);

	return (
		<SheetGrid
			minWidth={1300}
			maxHeight="calc(var(--page-height, 100vh) - 268px)"
			sx={{ minHeight: { sm: expandedId === null ? 0 : 320 }, '& > table': { tableLayout: 'fixed' } }}
		>
			<SortableHeadRow
				columns={BIRTH_ORDERS_COLUMNS}
				sort={sort}
				onSort={setSort}
				leading=""
			/>
			<TableBody>
				{orders.length === 0 && (
					<SheetGridEmptyRow colSpan={COL_SPAN}>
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
				{sortRows<BirthOrderWithRoll, BirthOrdersSortKey>(orders, sort, BIRTH_ORDERS_SORT_VALUES).map((order, index) => (
					<Fragment key={order.id}>
						<BirthOrderTableRow
							order={order}
							index={index}
							expanded={expandedId === order.id}
							onToggle={() => setExpandedId(expandedId === order.id ? null : order.id)}
							{...handlers}
						/>
						{expandedId === order.id && (
							<TableRow>
								<TableCell
									colSpan={COL_SPAN}
									sx={{ ...cellSx, bgcolor: 'background.paper' }}
								>
									<BirthOrderTableRoll
										order={order}
										onOpen={() => handlers.onOpen(order)}
									/>
								</TableCell>
							</TableRow>
						)}
					</Fragment>
				))}
			</TableBody>
			{orders.length > 0 && (
				<ListingFoot
					label={`${orders.length} de ${totalOrders} ${totalOrders === 1 ? 'orden' : 'órdenes'}`}
					labelSpan={5}
					total={orders.reduce((sum, order) => sum + order.head_count, 0)}
					totalName="vientres"
					restSpan={5}
				/>
			)}
		</SheetGrid>
	);
}
