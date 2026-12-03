import { useCallback, useMemo } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import { useActivities } from '@/features/activities/hooks/useActivities';
import { useBatchTypes } from '@/features/batch-types/hooks/useBatchTypes';

/** The activity a weaning destination lives in, as the order will declare it. */
export interface DestinationActivity {
	key: string;
	name: string;
}

const FALLBACK = { key: 'CRIA', name: 'Cría' };

/**
 * The activity each destination belongs to — the same rule the backend splits a weaning by
 * (`WeaningOrderRosterBuilder::activityOfDestination`): an existing batch says its own; a new
 * weaning batch, or calves weaned where they stand, are in the activity of the weaning batch type
 * (Cría). A batch from before batch types had an activity is in Cría too.
 *
 * Only to tell the operator beforehand how many orders the weaning becomes; the server decides.
 */
export function useDestinationActivity(batches: Batch[]) {
	const { activeCompanyId } = useCompany();
	const { data: activities = [] } = useActivities(activeCompanyId);
	const { data: batchTypes = [] } = useBatchTypes();

	const weaning = useMemo<DestinationActivity>(() => {
		const activityId = batchTypes.find((t) => t.code === 'WEANING')?.activity_id;
		const activity =
			activities.find((a) => a.id === activityId) ?? activities.find((a) => a.code?.toUpperCase() === 'CRIA');

		return activity ? { key: String(activity.id), name: activity.name } : FALLBACK;
	}, [activities, batchTypes]);

	const batchById = useMemo(() => new Map(batches.map((b) => [Number(b.id), b])), [batches]);

	return useCallback(
		(destination: { kind: 'existing' | 'new' | 'stay'; batchId?: number | null }): DestinationActivity => {
			if (destination.kind !== 'existing') return weaning;

			const batch = batchById.get(Number(destination.batchId));

			return batch?.activity_id != null
				? { key: String(batch.activity_id), name: batch.activity_name ?? weaning.name }
				: weaning;
		},
		[batchById, weaning]
	);
}
