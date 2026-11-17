import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';
import CreateBatchDialog from '@/ui/batches/components/CreateBatchDialog';
import { stageUi } from '../production-sheet/stageUi';
import type { AssignedBatch } from './activityTransfer';
import { bestBatchType, type TransferGroup } from './transferGroups';

/** Who the new batch is for: one animal (its cell) or several (the bulk bar), with their groups. */
export interface BatchCreateRequest {
	caravanIds: number[];
	groups: TransferGroup[];
}

interface RowBatchCreateDialogProps {
	request: BatchCreateRequest | null;
	onClose: () => void;
	onCreated: (caravanIds: number[], batch: AssignedBatch) => void;
}

interface CreatedBatch {
	id?: number;
	name?: string;
	activity_id?: number;
	activity_name?: string;
	activity_code?: string;
}

/**
 * "Crear lote nuevo" for one or several animals: the quick batch dialog with the type that fits their
 * target categories preselected, and that type's activity fixed when it has one.
 */
export default function RowBatchCreateDialog({ request, onClose, onCreated }: RowBatchCreateDialogProps) {
	const { data: batchTypes = [] } = useBatchTypes();
	const type = request ? bestBatchType(batchTypes, request.groups) : undefined;

	return (
		<CreateBatchDialog
			open={request !== null}
			onClose={onClose}
			fixedActivityId={type?.activity_id ?? undefined}
			initialBatchTypeId={type?.id}
			onSuccess={(created: CreatedBatch | null) => {
				if (!created?.id || !request || !created.activity_id) return;

				onCreated(request.caravanIds, {
					batchId: created.id,
					batchName: created.name ?? `Lote #${created.id}`,
					isNew: true,
					activityId: created.activity_id,
					activityName: created.activity_name ?? '',
					activityColor: stageUi(created.activity_code).color
				});
			}}
		/>
	);
}
