import React, { useMemo, useState } from 'react';
import {
	Box,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TablePagination,
	TableRow,
	Typography} from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import type { WorkTemplateScanRow } from '../types';
import { ScanIng01Toolbar, type Ing01RowFilter } from './ScanIng01Toolbar';
import { ScanIng01Row } from './ScanIng01Row';

const COLUMNS: { label: string; width?: number; align?: 'center' | 'right' }[] = [
	{ label: '#', width: 45, align: 'center' },
	{ label: 'Caravana / TAG *', width: 170 },
	{ label: 'Categoría', width: 200 },
	{ label: 'Sexo', width: 90, align: 'center' },
	{ label: 'Raza', width: 150 },
	{ label: 'Dientes', width: 85, align: 'center' },
	{ label: 'Peso (kg)', width: 110, align: 'right' },
	{ label: 'Observaciones' }
];

interface ScanIng01TableProps {
	rows: WorkTemplateScanRow[];
	onRowChange: (index: number, field: keyof WorkTemplateScanRow, value: unknown) => void;
	onAddRow: () => void;
	onDeleteRow: (index: number) => void;
}

/** Animals read from an ING-01 sheet: search, quick filters, editable rows and pagination. */
export const ScanIng01Table: React.FC<ScanIng01TableProps> = ({ rows, onRowChange, onAddRow, onDeleteRow }) => {
	const [searchTerm, setSearchTerm] = useState('');
	const [tableFilter, setTableFilter] = useState<Ing01RowFilter>('ALL');
	const [page, setPage] = useState(0);
	const [rowsPerPage, setRowsPerPage] = useState(15);

	const filteredRows = useMemo(() => {
		const q = searchTerm.trim().toLowerCase();

		return rows.filter((r) => {
			const matchesSearch =
				q === '' ||
				r.caravana.toLowerCase().includes(q) ||
				r.category.toLowerCase().includes(q) ||
				r.breed.toLowerCase().includes(q) ||
				r.observations.toLowerCase().includes(q);

			if (!matchesSearch) return false;

			if (tableFilter === 'VALID') {
				return r.caravana.trim() !== '' && (r.entry_weight === '' || Number(r.entry_weight) > 0);
			}

			if (tableFilter === 'WARNINGS') {
				return !r.caravana.trim() || (r.entry_weight !== '' && Number(r.entry_weight) <= 0);
			}

			return true;
		});
	}, [rows, searchTerm, tableFilter]);

	const paginatedRows = filteredRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

	const headerCellSx = {
		py: 1.5,
		px: 1.5,
		fontSize: 'min',
		fontWeight: 600,
		color: 'text.secondary',
		borderBottom: '1px solid',
		borderRight: '1px solid',
		borderColor: 'divider',
		whiteSpace: 'nowrap' as const,
		bgcolor: 'background.default'
	};

	return (
		<Box sx={{ p: 2.5 }}>
			<Box sx={{ mb: 2, pl: 1.5, borderLeft: (theme) => `3px solid ${theme.palette.primary.main}` }}>
				<Typography
					variant="overline"
					sx={{ color: 'text.secondary', fontWeight: 600, letterSpacing: 1 }}
				>
					Animales Detectados en la Planilla ({rows.length})
				</Typography>
			</Box>

			<ScanIng01Toolbar
				searchTerm={searchTerm}
				onSearchChange={(term) => {
					setSearchTerm(term);
					setPage(0);
				}}
				filter={tableFilter}
				onFilterChange={(filter) => {
					setTableFilter(filter);
					setPage(0);
				}}
				totalRows={rows.length}
				onAddRow={onAddRow}
			/>

			<Box
				sx={{
					border: '1px solid',
					borderColor: 'divider',
					borderRadius: '6px',
					overflow: 'hidden'
				}}
			>
				<Table
					size="small"
					stickyHeader
					sx={{ minWidth: 950, borderCollapse: 'collapse' }}
				>
					<TableHead>
						<TableRow>
							{COLUMNS.map((column) => (
								<TableCell
									key={column.label}
									sx={{ ...headerCellSx, width: column.width, textAlign: column.align }}
								>
									{column.label}
								</TableCell>
							))}
							<TableCell sx={{ ...headerCellSx, width: 45, borderRight: 0 }} />
						</TableRow>
					</TableHead>
					<TableBody>
						{paginatedRows.map((row, index) => {
							const globalIndex = page * rowsPerPage + index;
							return (
								<ScanIng01Row
									key={row.id || globalIndex}
									row={row}
									index={globalIndex}
									onChange={onRowChange}
									onDelete={onDeleteRow}
								/>
							);
						})}
						{filteredRows.length === 0 && (
							<TableRow>
								<TableCell
									colSpan={9}
									sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}
								>
									<Box sx={{ mb: 1, display: 'flex', justifyContent: 'center' }}>
										<FuseSvgIcon
											size={36}
											color="disabled"
										>
											heroicons-outline:magnifying-glass
										</FuseSvgIcon>
									</Box>
									<Typography
										variant="subtitle2"
										sx={{ fontWeight: 600 }}
									>
										No se encontraron animales con los filtros seleccionados
									</Typography>
									<Typography
										variant="caption"
										color="text.secondary"
									>
										Intente cambiar el término de búsqueda o haga clic en "Agregar Fila".
									</Typography>
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</Box>

			<TablePagination
				rowsPerPageOptions={[10, 15, 25, 50]}
				component="div"
				count={filteredRows.length}
				rowsPerPage={rowsPerPage}
				page={page}
				onPageChange={(_, newPage) => setPage(newPage)}
				onRowsPerPageChange={(e) => {
					setRowsPerPage(parseInt(e.target.value, 10));
					setPage(0);
				}}
				labelRowsPerPage="Filas por página:"
				labelDisplayedRows={({ from, to, count }) =>
					`${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`
				}
				sx={{ borderTop: 1, borderColor: 'divider', bgcolor: 'background.default' }}
			/>
		</Box>
	);
};
