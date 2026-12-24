import { TableBody, TableCell, TableHead, TableRow, TableSortLabel } from '@mui/material';
import { SheetGrid } from '@/components/sheet-grid/SheetGrid';
import { SheetGridEmptyRow } from '@/components/sheet-grid/SheetGridEmptyRow';
import { useGridCellStyles } from '@/components/sheet-grid/useGridCellStyles';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import PaddocksTableRow from './PaddocksTableRow';
import { nextSort, type PaddockSort, type PaddockSortKey } from './paddockTableModel';

interface Column {
	label: string;
	width?: number;
	sortKey?: PaddockSortKey;
	align?: 'right';
}

const COLUMNS: Column[] = [
	{ label: 'Potrero', width: 190 },
	{ label: 'Estado', width: 210 },
	{ label: 'Días', width: 90, sortKey: 'days', align: 'right' },
	{ label: 'Uso', width: 190 },
	{ label: 'Lotes', width: 64, align: 'right' },
	{ label: 'Qué lotes' },
	{ label: 'Cabezas', width: 96, sortKey: 'heads', align: 'right' },
	{ label: 'Peso en pie', width: 124, sortKey: 'kg', align: 'right' },
	{ label: 'Superficie', width: 108, sortKey: 'area', align: 'right' },
	{ label: 'Cab/ha', width: 84, sortKey: 'load', align: 'right' },
	{ label: 'En servicio', width: 140 }
];

interface PaddocksTableProps {
	paddocks: PaddockOccupancy[];
	sort: PaddockSort | null;
	onSort: (sort: PaddockSort | null) => void;
	/** Where the page of a paddock goes back to. */
	from: string;
	onOpen: (paddockId: number) => void;
}

/** Every paddock as a row, one fact per cell; the row opens the page of the paddock. */
export default function PaddocksTable({ paddocks, sort, onSort, from, onOpen }: PaddocksTableProps) {
	const { headSx, indexSx } = useGridCellStyles();

	return (
		<SheetGrid
			minWidth={1560}
			maxHeight={{ xs: 520, lg: 'calc(var(--page-height, 100vh) - 270px)' }}
			sx={{ '& table': { tableLayout: 'fixed' } }}
		>
			<TableHead>
				<TableRow>
					<TableCell sx={indexSx}>#</TableCell>
					{COLUMNS.map(({ label, width, sortKey, align }) => {
						const direction = sortKey && sort?.key === sortKey ? sort.direction : false;

						return (
							<TableCell
								key={label}
								align={align}
								sortDirection={direction}
								sx={{ ...headSx, width, whiteSpace: 'nowrap' }}
							>
								{sortKey ? (
									<TableSortLabel
										active={direction !== false}
										direction={direction || 'desc'}
										onClick={() => onSort(nextSort(sort, sortKey))}
									>
										{label}
									</TableSortLabel>
								) : (
									label
								)}
							</TableCell>
						);
					})}
					<TableCell sx={{ ...headSx, width: 48 }} />
				</TableRow>
			</TableHead>
			<TableBody>
				{paddocks.length === 0 && (
					<SheetGridEmptyRow colSpan={COLUMNS.length + 2}>
						Ningún potrero coincide con la búsqueda.
					</SheetGridEmptyRow>
				)}
				{paddocks.map((paddock, index) => (
					<PaddocksTableRow
						key={paddock.id}
						paddock={paddock}
						index={index}
						from={from}
						onOpen={() => onOpen(paddock.id)}
					/>
				))}
			</TableBody>
		</SheetGrid>
	);
}
