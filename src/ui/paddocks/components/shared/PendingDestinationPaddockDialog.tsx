import { useBatches } from '@/features/batches/hooks/useBatches';
import MoveBatchToPaddockDialog from '../move/MoveBatchToPaddockDialog';
import type { PendingDestinationPaddock } from './useDestinationPaddocks';

interface PendingDestinationPaddockDialogProps {
	pending: PendingDestinationPaddock | null;
	onClose: () => void;
}

/** «Cambiar de potrero» for a destination batch whose paddock has bulls: the paddock and the day come filled. */
export default function PendingDestinationPaddockDialog({ pending, onClose }: PendingDestinationPaddockDialogProps) {
	const { data: batches = [] } = useBatches(undefined, undefined, 'own');

	if (!pending) return null;

	return (
		<MoveBatchToPaddockDialog
			key={pending.batchId}
			open
			onClose={onClose}
			batch={{
				id: pending.batchId,
				name: batches.find((b) => b.id === pending.batchId)?.name ?? 'Lote destino',
				currentPaddock: null
			}}
			initialPaddockId={pending.paddockId}
			initialDate={pending.date}
			source="BATCH_REFILLED"
		/>
	);
}
