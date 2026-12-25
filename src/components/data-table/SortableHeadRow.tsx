import type { ReactNode } from 'react';
import { TableCell, TableHead, TableRow, TableSortLabel } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import { nextSort, type SortDirection, type TableSort } from './tableSort';

export interface TableColumn<K extends string> {
	/** Empty for a column of buttons; `id` names it then. */
	label: string;
	id?: string;
	width?: number;
	align?: 'right';
	sortKey?: K;
	/** What the first click does: figures go from the highest, names and dates from the first. */
	firstDirection?: SortDirection;
	sx?: SxProps<Theme>;
}

interface SortableHeadRowProps<K extends string> {
	columns: TableColumn<K>[];
	sort: TableSort<K> | null;
	onSort: (sort: TableSort<K> | null) => void;
	/** The narrow grey column: "#" over the row numbers, empty over the arrows, or the box that picks every row. */
	leading?: ReactNode;
}

/** The header of a listing: one row, and the columns that sort say which way. */
export default function SortableHeadRow<K extends string>({
	columns,
	sort,
	onSort,
	leading = '#'
}: SortableHeadRowProps<K>) {
	const { headSx, indexSx } = useGridCellStyles();

	return (
		<TableHead>
			<TableRow>
				<TableCell sx={indexSx}>{leading}</TableCell>
				{columns.map(({ label, id, width, align, sortKey, firstDirection = 'desc', sx }) => {
					const direction = sortKey && sort?.key === sortKey ? sort.direction : false;

					return (
						<TableCell
							key={id ?? label}
							align={align}
							sortDirection={direction}
							sx={[
								{ ...headSx, width, whiteSpace: 'nowrap' },
								...((Array.isArray(sx) ? sx : [sx]) as SxProps<Theme>[])
							] as SxProps<Theme>}
						>
							{sortKey ? (
								<TableSortLabel
									active={direction !== false}
									direction={direction || firstDirection}
									onClick={() => onSort(nextSort(sort, sortKey, firstDirection))}
									sx={{ '& .MuiTableSortLabel-icon': { fontSize: 16, mx: '2px' } }}
								>
									{label}
								</TableSortLabel>
							) : (
								label
							)}
						</TableCell>
					);
				})}
			</TableRow>
		</TableHead>
	);
}
