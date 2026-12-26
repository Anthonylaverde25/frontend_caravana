import { Paper, Table, TableBody, TableCell, TableHead, TablePagination, TableRow } from '@mui/material';
import { alpha } from '@mui/material/styles';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import EmptyPageRow from './EmptyPageRow';
import ExternalAnimalRow from './ExternalAnimalRow';
import ExternalColumnsHead from './ExternalColumnsHead';
import { useExternalGridStyles } from './externalGridStyles';
import type { ExternalAnimals } from './useExternalAnimals';

/** Every purchased animal in one table, a page at a time. */
export function ExternalFlatTable({ animals }: { animals: ExternalAnimals }) {
	const { active, border, headerBg, isDark } = useExternalGridStyles();
	const { pageRows, page, rowsPerPage, selectedIds } = animals;
	const pageIds = pageRows.map(({ caravan }) => caravan.id);
	const wholePage = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
	const groupCell = {
		fontWeight: 600,
		fontSize: 'support',
		borderBottom: '1px solid',
		borderColor: border,
		py: 1
	};

	return (
		<Paper
			elevation={0}
			sx={{
				border: 1,
				borderColor: border,
				borderRadius: '4px',
				overflow: 'hidden',
				bgcolor: 'background.paper'
			}}
		>
			<TableContainer sx={{ maxHeight: 'calc(var(--page-height, 100vh) - 360px)' }}>
				<Table
					stickyHeader
					size="small"
					sx={{ minWidth: 1150, borderCollapse: 'collapse' }}
				>
					<TableHead>
						<TableRow>
							<TableCell
								padding="none"
								sx={{ bgcolor: headerBg, width: 44, borderBottom: '1px solid', borderColor: border }}
							/>
							<TableCell
								colSpan={7}
								align="center"
								sx={{ ...groupCell, bgcolor: headerBg, color: 'text.secondary' }}
							>
								Datos de la Caravana
							</TableCell>
							<TableCell
								colSpan={3}
								align="center"
								sx={{
									...groupCell,
									bgcolor: alpha(active, isDark ? 0.09 : 0.06),
									color: 'primary.main'
								}}
							>
								Destino / Estado
							</TableCell>
						</TableRow>
						<ExternalColumnsHead
							withBatch
							checked={wholePage}
							indeterminate={pageIds.some((id) => selectedIds.includes(id)) && !wholePage}
							onToggle={() => animals.toggleMany(pageIds)}
						/>
					</TableHead>
					<TableBody>
						{pageRows.map(({ caravan, batch }, index) => (
							<ExternalAnimalRow
								key={caravan.id}
								caravan={caravan}
								batch={batch}
								index={index}
								number={page * rowsPerPage + index + 1}
								selected={selectedIds.includes(caravan.id)}
								onToggle={animals.toggle}
							/>
						))}
						{pageRows.length === 0 && <EmptyPageRow />}
					</TableBody>
				</Table>
			</TableContainer>

			<TablePagination
				rowsPerPageOptions={[10, 15, 25, 50]}
				component="div"
				count={animals.rows.length}
				rowsPerPage={rowsPerPage}
				page={page}
				onPageChange={(_, next) => animals.setPage(next)}
				onRowsPerPageChange={(event) => animals.changeRowsPerPage(parseInt(event.target.value, 10))}
				labelRowsPerPage="Filas por página:"
				labelDisplayedRows={({ from, to, count }) =>
					`${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`
				}
				sx={{ borderTop: 1, borderColor: border, bgcolor: 'background.default' }}
			/>
		</Paper>
	);
}

export default ExternalFlatTable;
