import { useEffect, useMemo, useState } from 'react';
import type { BullDestination } from '@/core/service-orders/domain/rules/bullDestinations';
import { exitLacksDestination } from '@/core/service-orders/domain/rules/bullExit';
import { useServiceOrderBullOrigins } from '@/features/gestation/hooks/useServiceOrderBullOrigins';

/**
 * Where a bull goes when he leaves a running service. He is offered the batch he came from, as his
 * movements record it; without that record the field starts empty and the user picks. Shared by
 * "Sustituir" and "Retirar sin reemplazo".
 */
export function useBullOriginDestination(
	open: boolean,
	orderId: number | undefined,
	bullId: number | undefined,
	batches: BullDestination[]
) {
	const { data: origins } = useServiceOrderBullOrigins(orderId, open);
	const [destinationBatchId, setDestinationBatchId] = useState<number | null>(null);
	const [destinationMissing, setDestinationMissing] = useState(false);

	const origin = bullId !== undefined ? origins?.get(bullId) : undefined;
	const originBatch = useMemo(
		() => batches.find((b) => b.id === origin?.batch_id) ?? null,
		[batches, origin?.batch_id]
	);

	useEffect(() => {
		if (open) {
			setDestinationBatchId(null);
			setDestinationMissing(false);
		}
	}, [open, bullId]);

	// The origin arrives after the dialog opens: it fills the destination only if none was chosen.
	useEffect(() => {
		if (open && originBatch) {
			setDestinationBatchId((current) => current ?? originBatch.id);
		}
	}, [open, originBatch]);

	const changeDestination = (id: number | null) => {
		setDestinationBatchId(id);
		setDestinationMissing(false);
	};

	/** Checked on click: a bull that leaves alive needs a batch to go to. */
	const validate = (reason: string): boolean => {
		const missing = exitLacksDestination(reason, destinationBatchId);
		setDestinationMissing(missing);
		return !missing;
	};

	return {
		destinationBatchId,
		changeDestination,
		destinationMissing,
		validate,
		originBatch,
		originMovedOn: originBatch ? (origin?.moved_on ?? null) : null
	};
}
