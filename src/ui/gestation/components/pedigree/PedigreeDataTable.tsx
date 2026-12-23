import { useMemo, useState } from 'react';
import {
	Box,
	Checkbox,
	CircularProgress,
	Paper,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TablePagination,
	TableRow,
	Typography,
	useTheme,
} from '@mui/material';
import TableContainer from '@/components/sheet-grid/ResponsiveTableContainer';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import { ApiGeneticsRepository, type InbreedingListItem, type InbreedingListMeta } from '@/core/genetics';
import PedigreeFilterBar, { type FilterStatus } from './PedigreeFilterBar';
import PedigreeSelectionBanner from './PedigreeSelectionBanner';
import PedigreeTableRow from './PedigreeTableRow';

const geneticsRepo = new ApiGeneticsRepository();

interface PedigreeDataTableProps {
	records: InbreedingListItem[];
	meta: InbreedingListMeta;
	isLoading?: boolean;
	searchTerm: string;
	onSearchChange: (value: string) => void;
	filterStatus: FilterStatus;
	onFilterChange: (status: FilterStatus) => void;
	inHerdOnly: boolean;
	onToggleInHerdOnly: (next: boolean) => void;
	page: number;
	onPageChange: (nextPage: number) => void;
	rowsPerPage: number;
	onRowsPerPageChange: (nextRowsPerPage: number) => void;
	totalSummaryCount: number;
	onFocusInTree: (caravanId: number) => void;
	onOpenMatingAdvisor: (item: InbreedingListItem) => void;
	onOpenRiskyCrosses: (item: InbreedingListItem) => void;
	onOpenIsolateDialog?: (records: InbreedingListItem[]) => void;
	onOpenRescueDialog?: (females: InbreedingListItem[]) => void;
}

export default function PedigreeDataTable({
	records,
	meta,
	isLoading = false,
	searchTerm,
	onSearchChange,
	filterStatus,
	onFilterChange,
	inHerdOnly,
	onToggleInHerdOnly,
	page,
	onPageChange,
	rowsPerPage,
	onRowsPerPageChange,
	totalSummaryCount,
	onFocusInTree,
	onOpenMatingAdvisor,
	onOpenRiskyCrosses,
	onOpenIsolateDialog,
	onOpenRescueDialog,
}: PedigreeDataTableProps) {
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';
	const [selectedMap, setSelectedMap] = useState<Map<number, InbreedingListItem>>(new Map());

	const headerBg = isDark ? '#1e293b' : '#f8fafc';
	const zebraBg = isDark ? 'rgba(255, 255, 255, 0.02)' : '#fafafa';

	const visibleIds = useMemo(() => records.map((r) => r.id), [records]);
	const allPageSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedMap.has(id));
	const somePageSelected = visibleIds.some((id) => selectedMap.has(id)) && !allPageSelected;

	const handleSelectPage = () => {
		setSelectedMap((prev) => {
			const next = new Map(prev);
			if (allPageSelected) {
				visibleIds.forEach((id) => next.delete(id));
			} else {
				records.forEach((r) => next.set(r.id, r));
			}
			return next;
		});
	};

	const handleToggleSelect = (item: InbreedingListItem) => {
		setSelectedMap((prev) => {
			const next = new Map(prev);
			if (next.has(item.id)) next.delete(item.id);
			else next.set(item.id, item);
			return next;
		});
	};

	const handleSelectByRisk = async (risks: ('CRITICAL' | 'HIGH')[]) => {
		const responses = await Promise.all(
			risks.map((risk) =>
				geneticsRepo.listInbreeding({
					risk,
					in_herd_only: inHerdOnly ? 1 : 0,
					per_page: 200,
				})
			)
		);
		const next = new Map<number, InbreedingListItem>();
		responses.forEach((res) => res.data.forEach((item) => next.set(item.id, item)));
		setSelectedMap(next);
	};

	const selectedRecordsList = useMemo(() => Array.from(selectedMap.values()), [selectedMap]);
	const selectedCaravanIds = useMemo(() => selectedRecordsList.map((r) => r.id), [selectedRecordsList]);
	const selectedFemalesList = useMemo(() => selectedRecordsList.filter((r) => r.sex === 'H'), [selectedRecordsList]);

	const headerCellStyle = {
		py: 1.5,
		px: 1.5,
		fontSize: '0.7rem',
		fontWeight: 700,
		textTransform: 'uppercase' as const,
		color: isDark ? '#94a3b8' : '#475569',
		borderBottom: '1px solid',
		borderRight: '1px solid',
		borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0',
		whiteSpace: 'nowrap' as const,
		letterSpacing: '0.04em',
		bgcolor: headerBg,
	};

	return (
		<Box sx={{ width: '100%' }}>
			<PedigreeFilterBar
				searchTerm={searchTerm}
				onSearchChange={onSearchChange}
				filterStatus={filterStatus}
				onFilterChange={onFilterChange}
				inHerdOnly={inHerdOnly}
				onToggleInHerdOnly={onToggleInHerdOnly}
				totalRecordsCount={totalSummaryCount}
				onSelectAllCritical={() => void handleSelectByRisk(['CRITICAL'])}
				onSelectAllHighAndCritical={() => void handleSelectByRisk(['CRITICAL', 'HIGH'])}
				isDark={isDark}
			/>

			<PedigreeSelectionBanner
				selectedCaravanIds={selectedCaravanIds}
				selectedRecordsList={selectedRecordsList}
				selectedFemalesList={selectedFemalesList}
				onOpenRescueDialog={onOpenRescueDialog}
				onOpenIsolateDialog={onOpenIsolateDialog}
				onClearSelection={() => setSelectedMap(new Map())}
				isDark={isDark}
			/>

			<Paper elevation={0} sx={{ border: 1, borderColor: theme.palette.divider, borderRadius: '4px', overflow: 'hidden', bgcolor: 'background.paper' }}>
				<TableContainer sx={{ maxHeight: 620 }}>
					<Table stickyHeader sx={{ minWidth: 1050, borderCollapse: 'collapse' }}>
						<TableHead>
							<TableRow sx={{ bgcolor: headerBg }}>
								<TableCell sx={{ ...headerCellStyle, width: 44, textAlign: 'center', p: 0.5 }}>
									<Checkbox size="small" checked={allPageSelected} indeterminate={somePageSelected} onChange={handleSelectPage} sx={{ p: 0.5 }} />
								</TableCell>
								<TableCell sx={{ ...headerCellStyle, width: 44, textAlign: 'center' }}>#</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 190 }}>Caravana / Animal</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 130 }}>Lote</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 160 }}>Padre (Sire)</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 160 }}>Madre (Dam)</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 150 }}>Profundidad / 5G</TableCell>
								<TableCell sx={{ ...headerCellStyle, minWidth: 185 }}>Consanguinidad (Fx)</TableCell>
								<TableCell sx={{ ...headerCellStyle, width: 65, textAlign: 'center' }}>Hijos</TableCell>
								<TableCell sx={{ ...headerCellStyle, width: 120, textAlign: 'center', borderRight: 0 }}>Acciones</TableCell>
							</TableRow>
						</TableHead>

						<TableBody>
							{isLoading && records.length === 0 ? (
								<TableRow>
									<TableCell colSpan={10} sx={{ py: 6, textAlign: 'center' }}>
										<CircularProgress size={26} />
									</TableCell>
								</TableRow>
							) : (
								records.map((r, index) => (
									<PedigreeTableRow
										key={r.id}
										r={r}
										index={index}
										isSelected={selectedMap.has(r.id)}
										page={page}
										rowsPerPage={rowsPerPage}
										onToggleSelect={handleToggleSelect}
										onFocusInTree={onFocusInTree}
										onOpenRiskyCrosses={onOpenRiskyCrosses}
										onOpenMatingAdvisor={onOpenMatingAdvisor}
										onOpenRescueDialog={onOpenRescueDialog}
										isDark={isDark}
										zebraBg={zebraBg}
									/>
								))
							)}

							{!isLoading && records.length === 0 && (
								<TableRow>
									<TableCell colSpan={10} sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
										<Box sx={{ mb: 1, display: 'flex', justifyContent: 'center' }}>
											<FuseSvgIcon size={36} color="disabled">heroicons-outline:magnifying-glass</FuseSvgIcon>
										</Box>
										<Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
											No se encontraron animales con los filtros seleccionados
										</Typography>
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</TableContainer>

				<TablePagination
					rowsPerPageOptions={[15, 25, 50, 100]}
					component="div"
					count={meta.total}
					rowsPerPage={rowsPerPage}
					page={page}
					onPageChange={(_, nextPage) => onPageChange(nextPage)}
					onRowsPerPageChange={(e) => onRowsPerPageChange(parseInt(e.target.value, 10))}
					labelRowsPerPage="Filas por página:"
					labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`}
					sx={{ borderTop: 1, borderColor: theme.palette.divider, bgcolor: isDark ? 'rgba(255, 255, 255, 0.01)' : '#fafafa' }}
				/>
			</Paper>
		</Box>
	);
}
