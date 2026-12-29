import { useEffect, useMemo, useState } from 'react';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { ServiceType, StartBatchServicePayload } from '@/core/service-orders/domain/entities/BatchService';
import { breedingMales, buildNaturalStart, serviceTypeFor } from '@/core/service-orders/domain/rules/batchService';
import { daysFromTodayLocal, todayLocal } from '@/core/service-orders/domain/rules/orderSheetDates';
import { markedBatchIds, paddockServiceGroups, releaseBullsProblem } from '@/core/service-orders/domain/rules/paddockService';
import { useServicePeriod } from '@/ui/gestation/hooks/useServicePeriod';

/**
 * State of «Soltar toros en el potrero»: the paddock's batches with females, the ones of Cría
 * and Reposición already marked (D5: the user takes off the ones that do not enter), then the bulls and the dates. One order serves every batch marked
 * (Potreros P17, P20); a natural service exposes every empty female of each.
 */
export function useReleaseBullsWizard(
	paddock: PaddockOccupancy | null,
	batches: Batch[],
	allCaravans: Caravan[]
) {
	/** Only what the user marked or took off; the rest comes as suggested. */
	const [markedByHand, setMarkedByHand] = useState<Record<number, boolean>>({});
	const [selectedMaleIds, setSelectedMaleIds] = useState<number[]>([]);
	const [maleSearch, setMaleSearch] = useState('');
	const {
		start: plannedStartDate,
		end: plannedEndDate,
		setStart: setPlannedStartDate,
		setEnd: setPlannedEndDate
	} = useServicePeriod(todayLocal(), daysFromTodayLocal(90));
	const [serviceType, setServiceType] = useState<ServiceType>('multi');
	const [observations, setObservations] = useState('');

	// Read from the batches and not from the card that opened the sheet: one may be created from here.
	const groups = useMemo(
		() => (paddock ? paddockServiceGroups(paddock.id, batches, allCaravans) : []),
		[paddock, batches, allCaravans]
	);

	useEffect(() => {
		setServiceType(serviceTypeFor(selectedMaleIds.length, serviceType));
	}, [selectedMaleIds.length, serviceType]);

	const selectedBatchIds = useMemo(() => markedBatchIds(groups, markedByHand), [groups, markedByHand]);
	const served = useMemo(
		() => groups.filter((g) => selectedBatchIds.includes(g.batchId)),
		[groups, selectedBatchIds]
	);
	const exposedCount = served.reduce((sum, g) => sum + g.empty.length, 0);
	const servedIds = useMemo(() => served.map((g) => g.batchId).sort((a, b) => a - b), [served]);
	/** The batch the request goes through: any served one, since all of them are equal in the order. */
	const anchorId = servedIds[0];
	const otherServedIds = useMemo(() => servedIds.slice(1), [servedIds]);
	const servedNames = served.map((g) => g.name).join(', ');
	const availableMales = useMemo(() => breedingMales(allCaravans), [allCaravans]);

	const toggleBatch = (batchId: number, on: boolean) =>
		setMarkedByHand((prev) => ({ ...prev, [batchId]: on }));

	/** The first thing still to load, told in the status and on the click of the primary button. */
	const missing = releaseBullsProblem({
		groups,
		exposedCount,
		bullIds: selectedMaleIds,
		startDate: plannedStartDate
	});

	const payload = (): StartBatchServicePayload => ({
		...buildNaturalStart({
			bullIds: selectedMaleIds,
			pickedFemaleIds: null,
			startDate: plannedStartDate,
			endDate: plannedEndDate,
			serviceType,
			observations
		}),
		...(otherServedIds.length > 0 ? { served_batch_ids: otherServedIds } : {})
	});

	return {
		groups,
		selectedBatchIds,
		toggleBatch,
		servedIds,
		anchorId,
		otherServedIds,
		servedNames,
		exposedCount,
		availableMales,
		selectedMaleIds,
		setSelectedMaleIds,
		maleSearch,
		setMaleSearch,
		plannedStartDate,
		setPlannedStartDate,
		plannedEndDate,
		setPlannedEndDate,
		serviceType,
		setServiceType,
		observations,
		setObservations,
		missing,
		payload
	};
}

export type ReleaseBullsWizard = ReturnType<typeof useReleaseBullsWizard>;
