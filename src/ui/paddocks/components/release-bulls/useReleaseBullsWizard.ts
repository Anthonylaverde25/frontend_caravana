import { useEffect, useMemo, useState } from 'react';
import type { Batch } from '@/core/batches/domain/entities/Batch';
import type { Caravan } from '@/core/caravans/domain/entities/Caravan';
import type { PaddockOccupancy } from '@/core/paddocks/domain/entities/PaddockOccupancy';
import type { ServiceType, StartBatchServicePayload } from '@/core/service-orders/domain/entities/BatchService';
import { breedingMales, buildNaturalStart, serviceTypeFor } from '@/core/service-orders/domain/rules/batchService';
import { paddockServiceGroups, releaseBullsProblem } from '@/core/service-orders/domain/rules/paddockService';
import { useServicePeriod } from '@/ui/gestation/hooks/useServicePeriod';

const isoDay = (date: Date) => date.toISOString().split('T')[0];
const inDays = (days: number) => {
	const date = new Date();
	date.setDate(date.getDate() + days);
	return isoDay(date);
};

/**
 * State of «Soltar toros en el potrero»: the paddock's batches with females, none marked (D5: the
 * user says which ones enter), then the bulls and the dates. One order serves every batch marked
 * (Potreros P17, P20); a natural service exposes every empty female of each.
 */
export function useReleaseBullsWizard(
	paddock: PaddockOccupancy | null,
	batches: Batch[],
	allCaravans: Caravan[]
) {
	const [selectedBatchIds, setSelectedBatchIds] = useState<number[]>([]);
	const [selectedMaleIds, setSelectedMaleIds] = useState<number[]>([]);
	const [maleSearch, setMaleSearch] = useState('');
	const {
		start: plannedStartDate,
		end: plannedEndDate,
		setStart: setPlannedStartDate,
		setEnd: setPlannedEndDate
	} = useServicePeriod(isoDay(new Date()), inDays(90));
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
		setSelectedBatchIds((prev) => (on ? [...new Set([...prev, batchId])] : prev.filter((id) => id !== batchId)));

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
