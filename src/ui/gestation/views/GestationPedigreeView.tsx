import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Stack, useTheme } from '@mui/material';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import type { InbreedingListItem } from '@/core/genetics';
import { useBulkTransferCaravans } from '@/features/caravans/hooks/useBulkTransferCaravans';
import CaravanRiskyCrossesDialog, { type RiskyCrossSubject } from '../components/pedigree/CaravanRiskyCrossesDialog';
import IsolateToReserveDialog from '../components/pedigree/IsolateToReserveDialog';
import MatingAdvisorDialog from '../components/pedigree/MatingAdvisorDialog';
import OutcrossingRescueDialog from '../components/pedigree/OutcrossingRescueDialog';
import PedigreeDataTable from '../components/pedigree/PedigreeDataTable';
import type { FilterStatus } from '../components/pedigree/PedigreeFilterBar';
import PedigreeSummaryCards from '../components/pedigree/PedigreeSummaryCards';
import { usePedigreeData } from '../components/pedigree/usePedigreeData';

export default function GestationPedigreeView() {
	const navigate = useNavigate();
	const theme = useTheme();
	const isDark = theme.palette.mode === 'dark';

	const [searchTerm, setSearchTerm] = useState('');
	const [filterStatus, setFilterStatus] = useState<FilterStatus>('ALL');
	const [inHerdOnly, setInHerdOnly] = useState(true);
	const [page, setPage] = useState(0);
	const [rowsPerPage, setRowsPerPage] = useState(15);

	const { items, summary, meta, isLoading } = usePedigreeData({
		search: searchTerm,
		risk: filterStatus,
		inHerdOnly,
		page,
		perPage: rowsPerPage,
	});

	const bulkTransferMutation = useBulkTransferCaravans();

	const [matingAdvisorOpen, setMatingAdvisorOpen] = useState(false);
	const [advisorInitialDamId, setAdvisorInitialDamId] = useState<number | null>(null);
	const [advisorInitialSireId, setAdvisorInitialSireId] = useState<number | null>(null);
	const [selectedRiskySubject, setSelectedRiskySubject] = useState<RiskyCrossSubject | null>(null);
	const [isolateDialogOpen, setIsolateDialogOpen] = useState(false);
	const [recordsToIsolate, setRecordsToIsolate] = useState<InbreedingListItem[]>([]);
	const [rescueDialogOpen, setRescueDialogOpen] = useState(false);
	const [femalesToRescue, setFemalesToRescue] = useState<InbreedingListItem[]>([]);

	const handleOpenMatingAdvisor = (item?: InbreedingListItem) => {
		if (item?.sex === 'H') {
			setAdvisorInitialDamId(item.id);
			setAdvisorInitialSireId(null);
		} else if (item?.sex === 'M') {
			setAdvisorInitialSireId(item.id);
			setAdvisorInitialDamId(null);
		} else {
			setAdvisorInitialDamId(null);
			setAdvisorInitialSireId(null);
		}
		setMatingAdvisorOpen(true);
	};

	const handleOpenMatingAdvisorPair = (damId?: number, sireId?: number) => {
		setAdvisorInitialDamId(damId ?? null);
		setAdvisorInitialSireId(sireId ?? null);
		setMatingAdvisorOpen(true);
	};

	const handleConfirmIsolate = async (reason: string) => {
		if (recordsToIsolate.length === 0) return;
		await bulkTransferMutation.mutateAsync({
			caravanIds: recordsToIsolate.map((r) => r.id),
			reason: reason || 'Apartado preventivo por consanguinidad desde Pedigree',
		});
		setIsolateDialogOpen(false);
		setRecordsToIsolate([]);
	};

	return (
		<ViewLayout
			title="Pedigree, Consanguinidad y Genealogía"
			subtitle="Control genealógico de rodeo, líneas paternas/maternas y evaluación de consanguinidad (Fx) calculada en el servidor."
			actions={
				<>
					<Button
						variant="outlined"
						startIcon={<FuseSvgIcon size={18}>heroicons-outline:share</FuseSvgIcon>}
						onClick={() => navigate('/gestation/pedigree/grafo')}
						sx={{ fontWeight: 600, textTransform: 'none', borderRadius: '6px', px: 2 }}
					>
						Grafo Genealógico
					</Button>
					<Button
						variant="contained"
						startIcon={<FuseSvgIcon size={18}>heroicons-outline:sparkles</FuseSvgIcon>}
						onClick={() => handleOpenMatingAdvisor()}
						sx={{ fontWeight: 600, textTransform: 'none', borderRadius: '6px', px: 2.5, bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
					>
						Simulador de Apareamiento
					</Button>
				</>
			}
		>
			<Stack spacing={2.5}>
				<PedigreeSummaryCards metrics={summary} isDark={isDark} />

				<PedigreeDataTable
					records={items}
					meta={meta}
					isLoading={isLoading}
					searchTerm={searchTerm}
					onSearchChange={(val) => {
						setSearchTerm(val);
						setPage(0);
					}}
					filterStatus={filterStatus}
					onFilterChange={(next) => {
						setFilterStatus(next);
						setPage(0);
					}}
					inHerdOnly={inHerdOnly}
					onToggleInHerdOnly={(next) => {
						setInHerdOnly(next);
						setPage(0);
					}}
					page={page}
					onPageChange={setPage}
					rowsPerPage={rowsPerPage}
					onRowsPerPageChange={(next) => {
						setRowsPerPage(next);
						setPage(0);
					}}
					totalSummaryCount={summary.total}
					onFocusInTree={(id) => navigate(`/gestation/pedigree/${id}`)}
					onOpenMatingAdvisor={handleOpenMatingAdvisor}
					onOpenRiskyCrosses={(item) => setSelectedRiskySubject(item)}
					onOpenIsolateDialog={(list) => {
						setRecordsToIsolate(list);
						setIsolateDialogOpen(true);
					}}
					onOpenRescueDialog={(females) => {
						setFemalesToRescue(females);
						setRescueDialogOpen(true);
					}}
				/>
			</Stack>

			<MatingAdvisorDialog
				open={matingAdvisorOpen}
				onClose={() => setMatingAdvisorOpen(false)}
				initialDamId={advisorInitialDamId}
				initialSireId={advisorInitialSireId}
			/>

			<CaravanRiskyCrossesDialog
				open={Boolean(selectedRiskySubject)}
				onClose={() => setSelectedRiskySubject(null)}
				caravan={selectedRiskySubject}
				onOpenMatingAdvisor={handleOpenMatingAdvisorPair}
			/>

			<IsolateToReserveDialog
				open={isolateDialogOpen}
				onClose={() => setIsolateDialogOpen(false)}
				selectedRecords={recordsToIsolate}
				onConfirm={handleConfirmIsolate}
				isSubmitting={bulkTransferMutation.isPending}
			/>

			<OutcrossingRescueDialog
				open={rescueDialogOpen}
				onClose={() => {
					setRescueDialogOpen(false);
					setFemalesToRescue([]);
				}}
				selectedFemaleRecords={femalesToRescue}
			/>
		</ViewLayout>
	);
}
