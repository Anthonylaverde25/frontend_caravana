import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { HerdNavigatorActions } from '@/ui/herd/hooks/useHerdNavigatorActions';
import AddCaravansDialog from 'src/ui/batches/components/AddCaravansDialog';
import StartBatchServiceDialog from 'src/ui/batches/components/dialogs/StartBatchServiceDialog';
import { BatchWeighingDialog } from '@/ui/weighing/components/batch-weighing/BatchWeighingDialog';
import ConsumptionDialog from '@/ui/stock/components/consumption/ConsumptionDialog';
import TagCalvesDialog from '@/ui/herd/components/tag-calves/TagCalvesDialog';
import MoveBatchToPaddockDialog from '../move/MoveBatchToPaddockDialog';
import RotatePaddockDialog from '../rotate/RotatePaddockDialog';
import ReleaseBullsDialog from '../release-bulls/ReleaseBullsDialog';
import WaterloggingDialogs from '../waterlogging/WaterloggingDialogs';
import PaddockWeighingDialog from '@/ui/weighing/components/paddock-weighing/PaddockWeighingDialog';

interface PaddockBatchDialogsProps {
	actions: HerdNavigatorActions;
	batches: Batch[];
}

/** All paddock and batch operational dialogs for the Potreros tab, mounted only while open. */
export default function PaddockBatchDialogs({ actions, batches }: PaddockBatchDialogsProps) {
	const byId = (id: number | null) => (id === null ? null : (batches.find((b) => b.id === id) ?? null));
	const addingTo = byId(actions.addingTo);
	const weighing = byId(actions.weighing);
	const consumingIn = byId(actions.consumingIn);
	const taggingIn = byId(actions.taggingIn);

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
			<WaterloggingDialogs
				request={actions.waterlogging}
				onClose={() => actions.recordWater(null)}
			/>
		</>
	);
}
