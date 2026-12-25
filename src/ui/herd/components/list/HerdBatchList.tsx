import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Box, Typography } from '@mui/material';
import ListingSkeleton from '@/components/data-table/ListingSkeleton';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useActivities } from '@/features/activities/hooks/useActivities';
import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';
import { useServiceOrders } from '@/features/gestation/hooks/useServiceOrders';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useCompany } from '@/contexts/CompanyContext';
import { useBatchFilters } from 'src/ui/batches/components/filters/useBatchFilters';
import AddCaravansDialog from 'src/ui/batches/components/AddCaravansDialog';
import StartBatchServiceDialog from 'src/ui/batches/components/dialogs/StartBatchServiceDialog';
import ServiceOrderDetailDrawer from '@/ui/gestation/components/service-order-drawer/ServiceOrderDetailDrawer';
import { BatchWeighingDialog } from '@/ui/weighing/components/batch-weighing/BatchWeighingDialog';
import ConsumptionDialog from '@/ui/stock/components/consumption/ConsumptionDialog';
import TagCalvesDialog from '../tag-calves/TagCalvesDialog';
import HerdBatchTablePanel from './table/HerdBatchTablePanel';
import HerdCaravanDialogs from '../shared/HerdCaravanDialogs';
import type { HerdCaravanDialogsState } from '../../hooks/useHerdCaravanDialogs';

interface HerdBatchListProps {
	onCreateBatch: () => void;
	/** Owned by the view, so its "Insertar caravana" action opens the same form. */
	dialogs: HerdCaravanDialogsState;
	emptyBatchesOnly?: boolean;
	stockedBatchesOnly?: boolean;
}

const asArray = <T,>(value: T[] | undefined): T[] => (Array.isArray(value) ? value : []);

/**
 * Own batches in a table with their figures and filters. Each row opens to its latest caravans.
 */
export function HerdBatchList({
	onCreateBatch,
	dialogs,
	emptyBatchesOnly = false,
	stockedBatchesOnly = false
}: HerdBatchListProps) {
	const navigate = useNavigate();
	const { activeCompanyId } = useCompany();
	const [addingTo, setAddingTo] = useState<Batch | null>(null);
	const [serviceFor, setServiceFor] = useState<Batch | null>(null);
	const [weighing, setWeighing] = useState<Batch | null>(null);
	const [consumingIn, setConsumingIn] = useState<Batch | null>(null);
	const [taggingIn, setTaggingIn] = useState<Batch | null>(null);
	const [openServiceOrderId, setOpenServiceOrderId] = useState<number | null>(null);

	const { data: batches, isLoading, isError } = useBatches(undefined, undefined, 'own');
	const { data: activities } = useActivities(activeCompanyId);
	const { data: batchTypes } = useBatchTypes();
	const { data: serviceOrders = [] } = useServiceOrders();
	const { data: allCaravans = [] } = useCaravans(openServiceOrderId ? activeCompanyId : null, 'own');

	const ownBatches = useMemo(() => {
		const list = asArray(batches).filter((b) => b && b.provider_id == null);
		if (emptyBatchesOnly) return list.filter((b) => b.head_count <= 0);
		if (stockedBatchesOnly) return list.filter((b) => b.head_count > 0);
		return list;
	}, [batches, emptyBatchesOnly, stockedBatchesOnly]);

	const openServiceOrder = useMemo(
		() => serviceOrders.find((o) => o.id === openServiceOrderId) ?? null,
		[serviceOrders, openServiceOrderId]
	);

	const filtersState = useBatchFilters({
		batches: ownBatches,
		activities: asArray(activities),
		// No farms: own batches have none (the company is its own farm), so there is no farm filter.
		batchTypes: asArray(batchTypes)
	});

	if (isLoading) {
		return <ListingSkeleton />;
	}

	if (isError) {
		return (
			<Box sx={{ p: 4, textAlign: 'center', color: 'error.main' }}>
				<Typography variant="h6">Error al cargar los lotes propios</Typography>
				<Typography variant="body2">Intente recargar la página más tarde.</Typography>
			</Box>
		);
	}

	return (
		<Box sx={{ width: '100%' }}>
			<HerdBatchTablePanel
				filtersState={filtersState}
				totalBatches={ownBatches.length}
				emptyBatchesOnly={emptyBatchesOnly}
				selectedCaravanId={dialogs.viewing?.id ?? null}
				onCreateBatch={onCreateBatch}
				onViewCaravan={dialogs.openView}
				onWeighCaravan={dialogs.openWeigh}
				onAddCaravans={setAddingTo}
				onWeighBatch={setWeighing}
				onConsume={setConsumingIn}
				onTagCalves={setTaggingIn}
				onStartService={setServiceFor}
				onOpenServiceOrder={setOpenServiceOrderId}
			/>

			{/* Mounted only while open: these dialogs derive state from queries that are idle when closed. */}
			{addingTo && (
				<AddCaravansDialog
					open
					onClose={() => setAddingTo(null)}
					batch={addingTo}
				/>
			)}
			{weighing && (
				<BatchWeighingDialog
					open
					onClose={() => setWeighing(null)}
					batch={weighing}
				/>
			)}
			{consumingIn && (
				<ConsumptionDialog
					open
					onClose={() => setConsumingIn(null)}
					batch={consumingIn}
				/>
			)}
			{taggingIn && (
				<TagCalvesDialog
					open
					onClose={() => setTaggingIn(null)}
					batch={taggingIn}
				/>
			)}
			{serviceFor && (
				<StartBatchServiceDialog
					open
					onClose={() => setServiceFor(null)}
					batch={serviceFor}
				/>
			)}
			<HerdCaravanDialogs
				dialogs={dialogs}
				ownBatches={ownBatches}
			/>
			<ServiceOrderDetailDrawer
				open={openServiceOrder !== null}
				onClose={() => setOpenServiceOrderId(null)}
				order={openServiceOrder}
				caravans={allCaravans}
				batches={ownBatches}
				onNavigateToServiceOrders={() => navigate('/gestation/services/conventional')}
			/>
		</Box>
	);
}

export default HerdBatchList;
