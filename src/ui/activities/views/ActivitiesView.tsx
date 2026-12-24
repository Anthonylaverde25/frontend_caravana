import {
	Box,
	Typography,
	Stack,
	Button,
	Menu,
	MenuItem,
} from '@mui/material';
import { useMemo, useState } from 'react';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from '@/components/ViewLayout';
import { useNavigate } from 'react-router';
import { useSnackbar } from 'notistack';

import { useCompany } from '@/contexts/CompanyContext';
import { useActivities } from '@/features/activities/hooks/useActivities';
import { ActivityBatch } from '@/core/activities/domain/entities/Activity';
import CreateTransferOrderDialog from '@/ui/transfer-orders/components/CreateTransferOrderDialog';
import ChangeBatchManagementDialog from '../dialogs/ChangeBatchManagementDialog';
import ProductionSheetBoard from '../components/production-sheet/ProductionSheetBoard';
import ProductionSheetFilters, {
	ManagementFilter,
} from '../components/production-sheet/ProductionSheetFilters';
import { declaresManagementSystem } from '../components/production-sheet/managementSystem';
import type { ProductionStage } from '../components/production-sheet/batchDropRules';
import { stageUi } from '../components/production-sheet/stageUi';
import ActivityTransferDialog from '../dialogs/activity-transfer/ActivityTransferDialog';
import { useActivityTransferRoute, type TransferSheetMode } from '../hooks/useActivityTransferRoute';

export interface ActivitiesViewProps {
	subHeader?: React.ReactNode;
}

/**
 * ActivitiesView Component
 * Production board showing livestock batches across different production stages.
 *
 * Moving livestock forward is done by TRANSFERRING the animals to another batch, not
 * by changing the activity of the batch: a batch is immutable in its (activity, type)
 * pair, and a batch that migrated stage could not be split into several specialised
 * child batches nor keep the individual traceability of each animal.
 */
export default function ActivitiesView({ subHeader }: ActivitiesViewProps = {}) {
	const navigate = useNavigate();
	const { enqueueSnackbar } = useSnackbar();
	const { activeCompanyId } = useCompany();
	const { data: activities, isLoading } = useActivities(activeCompanyId);

	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [selectedBatch, setSelectedBatch] = useState<
		(ActivityBatch & { activityName?: string; activityCode?: string }) | null
	>(null);
	/** The source picker, to build an order or to register a movement that already happened. */
	const [pickerIntent, setPickerIntent] = useState<TransferSheetMode | null>(null);
	const [isManagementDialogOpen, setIsManagementDialogOpen] = useState(false);

	// The batch being transferred lives in the URL: reloads, links and Back all work.
	const activityTransfer = useActivityTransferRoute(activities, isLoading);

	const [managementFilter, setManagementFilter] = useState<ManagementFilter>('ALL');
	const [hideEmptyBatches, setHideEmptyBatches] = useState(false);

	const handleOpenMenu = (
		event: React.MouseEvent<HTMLElement>,
		batch: ActivityBatch,
		stage: { name: string; code: string },
	) => {
		event.stopPropagation();
		setAnchorEl(event.currentTarget);
		setSelectedBatch({ ...batch, activityName: stage.name, activityCode: stage.code });
	};

	const handleCloseMenu = () => {
		setAnchorEl(null);
	};

	const handleTransfer = () => {
		if (selectedBatch) {
			activityTransfer.open(selectedBatch.id);
		}

		handleCloseMenu();
	};

	// The same movement, on paper. Whoever prefers to walk out to the chute with a sheet
	// instead of loading the batch from memory starts here.
	const handlePrintCact01 = () => {
		if (selectedBatch) {
			navigate(`/work-templates/CACT-01?sourceBatchId=${selectedBatch.id}`);
		}

		handleCloseMenu();
	};

	const handleChangeManagement = () => {
		setIsManagementDialogOpen(true);
		handleCloseMenu();
	};

	// Phase 1 of drag and drop: the drop is only reported. It will open the activity transfer
	// with the target stage chosen; it will never change the batch's activity.
	const handleBatchDrop = (batch: ActivityBatch, source: ProductionStage, target: ProductionStage) => {
		enqueueSnackbar(`${batch.name}: ${source.name} → ${target.name} (todavía no transfiere)`, {
			variant: 'info',
		});
	};

	// Filter only enabled activities and sort by sortOrder
	const stages = useMemo<ProductionStage[]>(
		() =>
			activities
				?.filter((a) => a.isEnabled)
				.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
				.map((a) => ({
					...a,
					batches: (a.batches || []).filter((batch) => {
						if (hideEmptyBatches && !batch.count && !batch.pendingIdentificationCount) return false;

						if (managementFilter === 'ALL') return true;

						// A batch that never declared its management system is not an answer
						// to "penned or grazing", so it is left out of both instead of being
						// counted as extensive on the strength of a default nobody stated.
						// It has its own option now, which is what turns the gap into a list
						// of batches somebody still has to ask about.
						const declared = declaresManagementSystem(batch);

						if (managementFilter === 'UNDECLARED') return !declared;

						if (!declared) return false;

						return managementFilter === 'CONFINED' ? batch.isConfined : !batch.isConfined;
					}),
					icon: stageUi(a.code).icon,
					color: stageUi(a.code).color,
					tag: a.isFinal ? 'Último destino' : a.isInitial ? 'Origen · entrada' : 'Intermedia',
				})) || [],
		[activities, hideEmptyBatches, managementFilter],
	);

	// The farm of each batch only tells something when the company runs more than one.
	const showFarm = useMemo(
		() => new Set(stages.flatMap((s) => s.batches.map((b) => b.farmName)).filter(Boolean)).size > 1,
		[stages],
	);

	if (isLoading) {
		return (
			<Box className="p-24">
				<Typography>Cargando actividades...</Typography>
			</Box>
		);
	}

	return (
		<ViewLayout
			title="Planilla de Producción"
			subtitle="Control de existencias y movimientos por etapa productiva."
			subHeader={subHeader}
			actions={
				<Stack
					direction="row"
					spacing={2}
					alignItems="center"
				>
					<ProductionSheetFilters
						managementFilter={managementFilter}
						onManagementFilterChange={setManagementFilter}
						hideEmptyBatches={hideEmptyBatches}
						onHideEmptyBatchesChange={setHideEmptyBatches}
					/>
					<Button
						variant="outlined"
						size="small"
						onClick={() => setPickerIntent('register')}
						startIcon={<FuseSvgIcon size={18}>heroicons-outline:clipboard-document-check</FuseSvgIcon>}
						sx={{
							textTransform: 'none',
							fontWeight: 600,
							borderRadius: '4px',
							bgcolor: 'white',
							borderColor: 'divider',
							color: 'text.primary',
							'&:hover': { bgcolor: 'action.hover' },
						}}
					>
						Registrar transferencia
					</Button>
					<Button
						variant="contained"
						color="primary"
						size="small"
						onClick={() => setPickerIntent('order')}
						startIcon={<FuseSvgIcon size={18}>heroicons-outline:plus</FuseSvgIcon>}
						sx={{
							textTransform: 'none',
							fontWeight: 600,
							borderRadius: '4px',
							boxShadow: 'none',
							'&:hover': { boxShadow: 'none' },
						}}
					>
						Crear orden de transferencia
					</Button>
				</Stack>
			}
		>
			<ProductionSheetBoard
				stages={stages}
				showFarm={showFarm}
				onOpenMenu={handleOpenMenu}
				onTransferActivity={(b) => activityTransfer.open(b.id)}
				onBatchDrop={handleBatchDrop}
			/>

			<Menu
				anchorEl={anchorEl}
				open={Boolean(anchorEl)}
				onClose={handleCloseMenu}
				PaperProps={{
					sx: {
						boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
						border: '1px solid', borderColor: 'divider',
						minWidth: 240,
						borderRadius: '8px',
					},
				}}
			>
				<Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid', borderBottomColor: 'divider', mb: 1 }}>
					<Typography
						variant="caption"
						sx={{ fontWeight: 600, color: 'text.secondary', fontSize: 'min' }}
					>
						{selectedBatch?.name}
					</Typography>
				</Box>

				<MenuItem
					onClick={handleTransfer}
					sx={{ fontSize: 'support', fontWeight: 600, py: 1.2, px: 2, gap: 1.5 }}
				>
					<FuseSvgIcon size={18}>heroicons-outline:arrows-right-left</FuseSvgIcon>
					Transferir animales
				</MenuItem>

				<MenuItem
					onClick={handlePrintCact01}
					sx={{ fontSize: 'support', fontWeight: 600, py: 1.2, px: 2, gap: 1.5 }}
				>
					<FuseSvgIcon size={18}>heroicons-outline:printer</FuseSvgIcon>
					Imprimir Planilla CACT-01
				</MenuItem>

				<MenuItem
					onClick={handleChangeManagement}
					sx={{ fontSize: 'support', fontWeight: 600, py: 1.2, px: 2, gap: 1.5 }}
				>
					<FuseSvgIcon size={18}>
						{selectedBatch?.isConfined === true ? 'heroicons-outline:sun' : 'heroicons-outline:home'}
					</FuseSvgIcon>
					Cambiar sistema de manejo
				</MenuItem>
			</Menu>

			<ChangeBatchManagementDialog
				open={isManagementDialogOpen}
				onClose={() => setIsManagementDialogOpen(false)}
				batch={selectedBatch}
			/>

			<ActivityTransferDialog
				open={activityTransfer.batch !== null}
				onClose={activityTransfer.close}
				batch={activityTransfer.batch}
				mode={activityTransfer.mode}
			/>

			<CreateTransferOrderDialog
				open={pickerIntent !== null}
				intent={pickerIntent ?? 'order'}
				onClose={() => setPickerIntent(null)}
			/>
		</ViewLayout>
	);
}