import { useNavigate } from 'react-router';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { useCompany } from '@/contexts/CompanyContext';
import { useServiceOrders } from '@/features/gestation/hooks/useServiceOrders';
import { useCaravans } from '@/features/caravans/hooks/useCaravans';
import AddCaravansDialog from 'src/ui/batches/components/AddCaravansDialog';
import StartBatchServiceDialog from 'src/ui/batches/components/dialogs/StartBatchServiceDialog';
import ServiceOrderDetailDrawer from '@/ui/gestation/components/service-order-drawer/ServiceOrderDetailDrawer';
import { BatchWeighingDialog } from '@/ui/weighing/components/batch-weighing/BatchWeighingDialog';
import ConsumptionDialog from '@/ui/stock/components/consumption/ConsumptionDialog';
import MoveBatchToPaddockDialog from '@/ui/paddocks/components/move/MoveBatchToPaddockDialog';
import RotatePaddockDialog from '@/ui/paddocks/components/rotate/RotatePaddockDialog';
import ReleaseBullsDialog from '@/ui/paddocks/components/release-bulls/ReleaseBullsDialog';
import PaddockWeighingDialog from '@/ui/weighing/components/paddock-weighing/PaddockWeighingDialog';
import TagCalvesDialog from '../tag-calves/TagCalvesDialog';
import HerdCaravanDialogs from '../shared/HerdCaravanDialogs';
import type { HerdCaravanDialogsState } from '../../hooks/useHerdCaravanDialogs';
import type { HerdNavigatorActions } from '../../hooks/useHerdNavigatorActions';

interface HerdNavigatorDialogsProps {
	actions: HerdNavigatorActions;
	caravanDialogs: HerdCaravanDialogsState;
	batches: Batch[];
}

/** Every dialog of the navigator, mounted only while open: the same ones /herd uses. */
export function HerdNavigatorDialogs({ actions, caravanDialogs, batches }: HerdNavigatorDialogsProps) {
	const navigate = useNavigate();
	const { activeCompanyId } = useCompany();
	const { data: serviceOrders = [] } = useServiceOrders();
	const { data: allCaravans = [] } = useCaravans(actions.serviceOrderId ? activeCompanyId : null, 'own');
	const byId = (id: number | null) => (id === null ? null : (batches.find((b) => b.id === id) ?? null));
	const addingTo = byId(actions.addingTo);
	const weighing = byId(actions.weighing);
	const consumingIn = byId(actions.consumingIn);
	const taggingIn = byId(actions.taggingIn);
	const serviceOrder = serviceOrders.find((o) => o.id === actions.serviceOrderId) ?? null;

	return (
		<>
			{addingTo && (
				<AddCaravansDialog
					open
					onClose={() => actions.addCaravans(null)}
					batch={addingTo}
				/>
			)}
			{weighing && (
				<BatchWeighingDialog
					open
					onClose={() => actions.weigh(null)}
					batch={weighing}
				/>
			)}
			{consumingIn && (
				<ConsumptionDialog
					open
					onClose={() => actions.consume(null)}
					batch={consumingIn}
				/>
			)}
			{taggingIn && (
				<TagCalvesDialog
					open
					onClose={() => actions.tagCalves(null)}
					batch={taggingIn}
				/>
			)}
			{actions.serviceFor && (
				<StartBatchServiceDialog
					open
					onClose={() => actions.startService(null)}
					batch={actions.serviceFor}
				/>
			)}
			{actions.moving && (
				<MoveBatchToPaddockDialog
					open
					onClose={() => actions.move(null)}
					batch={actions.moving}
				/>
			)}
			<RotatePaddockDialog
				paddock={actions.rotating}
				onClose={() => actions.rotate(null)}
			/>
			<ReleaseBullsDialog
				paddock={actions.releasingIn}
				onClose={() => actions.releaseBulls(null)}
			/>
			<PaddockWeighingDialog
				paddock={actions.weighingPaddock}
				onClose={() => actions.weighPaddock(null)}
			/>
			<HerdCaravanDialogs
				dialogs={caravanDialogs}
				ownBatches={batches}
			/>
			<ServiceOrderDetailDrawer
				open={serviceOrder !== null}
				onClose={() => actions.openServiceOrder(null)}
				order={serviceOrder}
				caravans={allCaravans}
				batches={batches}
				onNavigateToServiceOrders={() => navigate('/gestation/services/conventional')}
			/>
		</>
	);
}

export default HerdNavigatorDialogs;
