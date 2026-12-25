import { useMemo, useState } from 'react';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import ViewLayout from 'src/components/ViewLayout';
import { useCompany } from '@/contexts/CompanyContext';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import { useBatches } from '@/features/batches/hooks/useBatches';
import { useServiceOrders } from '@/features/gestation/hooks/useServiceOrders';
import ServiceOrderDetailDrawer from '@/ui/gestation/components/service-order-drawer/ServiceOrderDetailDrawer';
import HerdCaravanDialogs from '@/ui/herd/components/shared/HerdCaravanDialogs';
import { useHerdCaravanDialogs } from '@/ui/herd/hooks/useHerdCaravanDialogs';
import { useGestationBatchGroups } from '../components/list/useGestationBatchGroups';
import GestationTablePanel from '../components/list/table/GestationTablePanel';
import ListingSkeleton from '@/components/data-table/ListingSkeleton';

/**
 * GestationListView Component
 * The batches with pregnant females in a table; each one opens to its females, as in /herd.
 */
function GestationListView() {
	const navigate = useNavigate();
	const { activeCompanyId } = useCompany();
	const dialogs = useHerdCaravanDialogs();
	const [openServiceOrderId, setOpenServiceOrderId] = useState<number | null>(null);

	const { data: caravans = [], isLoading: isLoadingCaravans } = useCaravans(activeCompanyId);
	const { data: batches = [], isLoading: isLoadingBatches } = useBatches(undefined, undefined, 'own');
	const { data: serviceOrders = [] } = useServiceOrders();

	const ownBatches = useMemo(
		() => (Array.isArray(batches) ? batches.filter((b) => b && b.provider_id == null) : []),
		[batches]
	);

	const openServiceOrder = useMemo(
		() => serviceOrders.find((o) => o.id === openServiceOrderId) ?? null,
		[serviceOrders, openServiceOrderId]
	);

	const listing = useGestationBatchGroups(caravans, ownBatches);
	const isLoading = isLoadingCaravans && isLoadingBatches;

	return (
		<ViewLayout
			title="Monitoreo Gestacional por Lotes"
			subtitle="Tus lotes con vientres gestantes y sus próximos partos en un solo lugar. Expandí un lote para revisar su estado obstétrico."
			actions={
				<Button
					variant="text"
					startIcon={<FuseSvgIcon size={20}>heroicons-outline:arrow-left</FuseSvgIcon>}
					onClick={() => navigate('/gestation')}
					sx={{ textTransform: 'none', fontWeight: 600, color: 'primary.main' }}
				>
					Volver al Dashboard
				</Button>
			}
		>
			{isLoading ? (
				<ListingSkeleton />
			) : (
				<GestationTablePanel
					listing={listing}
					selectedCaravanId={dialogs.viewing?.id ?? null}
					onViewCaravan={dialogs.openView}
					onEditCaravan={dialogs.openEdit}
					onWeighCaravan={dialogs.openWeigh}
					onAbortCaravan={dialogs.openAbort}
					onOpenServiceOrder={setOpenServiceOrderId}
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
				caravans={caravans}
				batches={ownBatches}
				onNavigateToServiceOrders={() => navigate('/gestation/services/conventional')}
			/>
		</ViewLayout>
	);
}

export default GestationListView;
